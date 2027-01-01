#!/usr/bin/env node
/**
 * Keeps the pool of free translation models current.
 *
 * Retired models are deleted, new ones are tried, and the ones that failed are
 * tried again: a model is out for as long as it is broken, not for good. Live
 * traffic records its own outcomes, so a model readers are using needs no probe.
 *
 * It checks the output and not just the status because some models answer 200
 * with a safety verdict or with their own reasoning, and accepting one would
 * put that text in the shared cache as the Spanish synopsis.
 *
 * Env: OR_API_KEY, RSS_DB_URL, RSS_DB_TOKEN
 */
import { createClient } from '@libsql/client'
import {
    TRANSLATE_SYSTEM_PROMPT, callFreeModel, ensureModelTable, fetchFreeCatalogue,
    freeRequestsLeft, looksLikeSpanish, recordOutcome,
} from '../server/utils/translation.ts'

const SAMPLE =
    'A washed-up detective returns to his hometown to investigate a series of disappearances that mirror a case he failed to solve twenty years ago.'
const STALE_AFTER_DAYS = 4
const MAX_PROBES = 5
const RESERVE = 30 // the backfill and the readers come after this

function required(name) {
    const v = process.env[name]
    if (!v) { console.error(`✗ ${name} is not set.`); process.exit(1) }
    return v.trim()
}

async function main() {
    const key = required('OR_API_KEY')
    const db = createClient({ url: required('RSS_DB_URL'), authToken: required('RSS_DB_TOKEN') })
    await ensureModelTable(db)

    const catalogue = await fetchFreeCatalogue()
    if (!catalogue.length) {
        // A bad day at OpenRouter must not wipe a good snapshot.
        console.error('✗ The catalogue returned no free models. Leaving the snapshot untouched.')
        process.exit(1)
    }

    const retired = await db.execute({
        sql: `DELETE FROM translation_models WHERE id NOT IN (${catalogue.map(() => '?').join(',')})`,
        args: catalogue,
    })
    const known = new Map((await db.execute('SELECT id, usable, checked_at FROM translation_models')).rows
        .map((r) => [String(r.id), { usable: Number(r.usable) === 1, at: String(r.checked_at) }]))

    const cutoff = new Date(Date.now() - STALE_AFTER_DAYS * 86_400_000).toISOString()
    const due = catalogue
        .filter((id) => !known.get(id)?.usable || known.get(id).at < cutoff)
        .sort((a, b) => (known.get(a)?.at ?? '').localeCompare(known.get(b)?.at ?? '')) // never tried, then oldest

    console.log(`→ ${catalogue.length} free models · ${retired.rowsAffected} retired · ${due.length} due a probe\n`)

    let answered = 0
    for (const model of due) {
        if (answered >= MAX_PROBES) break
        if (await freeRequestsLeft(key) <= RESERVE) { console.log('  the rest of the allowance is for readers; stopping'); break }

        const started = Date.now()
        let reason = null
        try {
            const out = await callFreeModel(
                key, model,
                [{ role: 'system', content: TRANSLATE_SYSTEM_PROMPT }, { role: 'user', content: SAMPLE }],
                300, AbortSignal.timeout(45_000),
            )
            if (!looksLikeSpanish(out, SAMPLE)) reason = out ? `not a translation: ${out.slice(0, 60)}` : 'empty response'
        } catch (e) {
            if (e.accountQuota) { console.log('  the free allowance is spent; stopping'); break }
            if (e.status === 429) { console.log(`  ~ ${model}: provider busy, left as it was`); continue }
            reason = e.message.slice(0, 120)
        }
        answered += 1
        const ms = Date.now() - started
        recordOutcome(db, model, !reason, ms, reason)
        known.set(model, { usable: !reason })
        console.log(`  ${reason ? '✗' : '✓'} ${model.padEnd(50)} ${String(ms).padStart(5)}ms  ${reason ?? ''}`)
        await new Promise((r) => setTimeout(r, 3000)) // 20 requests a minute
    }

    const usable = [...known.values()].filter((m) => m.usable).length
    console.log(`\n✓ probed ${answered} · ${usable} usable models in the pool`)
}

main().catch((e) => { console.error('✗ Refresh failed:', e?.message || e); process.exit(1) })
