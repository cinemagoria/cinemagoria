#!/usr/bin/env node
/**
 * Fills the empty `spanish_desc` columns in the curated tables.
 *
 * These rows are what the homepage and the noir archive read directly, with no
 * translation at request time. Every one filled here is a synopsis that will
 * never cost a model call again, for any visitor.
 *
 * Order matters for cost: whatever a visitor has already had translated lives
 * in `overviews_cache`, so that is copied first and for free. Only what is left
 * reaches a model, and the result is written back to both tables so the runtime
 * path benefits too.
 *
 * Resumable: it only ever selects rows that are still empty, so it can be
 * stopped and re-run. It stops at `BACKFILL_LIMIT` translations, or earlier to
 * leave RESERVE requests of the day's free allowance for actual readers.
 *
 * Fails when there was work, allowance to do it, and nothing got done. Forty
 * green runs that translated one synopsis between them is how the last fault
 * went unnoticed for weeks.
 *
 * Env: OR_API_KEY, RSS_DB_URL, RSS_DB_TOKEN, BACKFILL_LIMIT (optional)
 */
import { createClient } from '@libsql/client'
import {
    TRANSLATE_SYSTEM_PROMPT, callFreeModel, fetchFreeCatalogue, freeRequestsLeft,
    looksLikeSpanish, rankedModels, recordOutcome,
} from '../server/utils/translation.ts'

const TABLES = ['hero_selections', 'noir_historical']
const RESERVE = 15
const ROUNDS = 3
const ROUND_WAIT_MS = 20_000
const TIMEOUT_MS = 45_000

function required(n) {
    const v = process.env[n]
    if (!v) { console.error(`✗ ${n} is not set.`); process.exit(1) }
    return v.trim()
}

/** Tries every model; when all of them are busy, waits and goes round again. */
async function translate(db, text, models, key) {
    const messages = [{ role: 'system', content: TRANSLATE_SYSTEM_PROMPT }, { role: 'user', content: text }]
    for (let round = 1; round <= ROUNDS && models.length; round += 1) {
        for (const model of [...models]) {
            const started = Date.now()
            let reason
            try {
                const out = await callFreeModel(key, model, messages, Math.ceil(text.length / 2) + 400, AbortSignal.timeout(TIMEOUT_MS))
                if (looksLikeSpanish(out, text)) {
                    recordOutcome(db, model, true, Date.now() - started, null)
                    return { out, model }
                }
                reason = out ? 'not a translation' : 'empty response'
            } catch (e) {
                if (e.accountQuota) return { quota: true }
                if (e.status === 429) continue // its provider is busy; the next round may find it free
                reason = e.message.slice(0, 200)
            }
            // It failed on its own account, so this run stops asking it.
            models.splice(models.indexOf(model), 1)
            recordOutcome(db, model, false, Date.now() - started, reason)
            console.log(`    dropped ${model}: ${reason}`)
        }
        if (round < ROUNDS && models.length) await new Promise((r) => setTimeout(r, ROUND_WAIT_MS))
    }
    return null
}

async function main() {
    const key = required('OR_API_KEY')
    const db = createClient({ url: required('RSS_DB_URL'), authToken: required('RSS_DB_TOKEN') })

    const ranked = await rankedModels(db)
    const models = ranked.length ? [...ranked] : [...await fetchFreeCatalogue()]
    console.log(`→ ${models.length} models available · ${await freeRequestsLeft(key)} free requests left today\n`)

    const limit = Number(process.env.BACKFILL_LIMIT || 0) || 15
    let copied = 0, translated = 0, failed = 0, skipped = 0, stop = null

    for (const table of TABLES) {
        const rows = (await db.execute(
            `SELECT t.tmdb_id, t.media_type, t.title, t.overview, c.content_en AS cached_en, c.content_es
             FROM ${table} t
             LEFT JOIN overviews_cache c ON c.tmdb_id = t.tmdb_id AND c.media_type = t.media_type
             WHERE t.spanish_desc IS NULL OR TRIM(t.spanish_desc) = ''`,
        )).rows

        console.log(`── ${table}: ${rows.length} rows to fill`)

        for (const row of rows) {
            const title = String(row.title ?? row.tmdb_id).slice(0, 42)
            const english = String(row.overview ?? '').trim()

            if (!english) { skipped += 1; console.log(`  · ${title.padEnd(44)} no English source`); continue }

            // Free: someone already had this translated at request time — but
            // only if it is a translation of the synopsis that is there now.
            // TMDB rewrites overviews, and a cache row keyed only by id would
            // otherwise hand over faithful Spanish for a text that no longer
            // exists.
            if (row.content_es && String(row.cached_en ?? '').trim() === english) {
                await db.execute({
                    sql: `UPDATE ${table} SET spanish_desc = ?, desc_audited_at = ? WHERE tmdb_id = ? AND media_type = ?`,
                    args: [String(row.content_es), new Date().toISOString(), row.tmdb_id, row.media_type],
                })
                copied += 1
                console.log(`  ↺ ${title.padEnd(44)} from cache`)
                continue
            }

            if (stop) continue // the rest of the table may still have free copies
            if (translated >= limit) { stop = `reached BACKFILL_LIMIT (${limit})`; continue }
            if (await freeRequestsLeft(key) <= RESERVE) { stop = `${RESERVE} free requests left, kept for readers`; continue }

            const result = await translate(db, english, models, key)
            if (result?.quota) { stop = "today's free allowance is spent"; continue }
            if (!result) {
                failed += 1
                console.log(`  ✗ ${title.padEnd(44)} no model answered`)
                if (!models.length) stop = 'every model failed'
                continue
            }

            await db.batch([
                {
                    sql: `UPDATE ${table} SET spanish_desc = ?, desc_audited_at = ? WHERE tmdb_id = ? AND media_type = ?`,
                    args: [result.out, new Date().toISOString(), row.tmdb_id, row.media_type],
                },
                {
                    sql: `INSERT INTO overviews_cache (tmdb_id, media_type, content_en, content_es, content_hash)
                          VALUES (?, ?, ?, ?, 'backfill')
                          ON CONFLICT(tmdb_id, media_type) DO UPDATE SET
                            content_en = excluded.content_en,
                            content_es = excluded.content_es,
                            content_hash = excluded.content_hash,
                            updated_at = unixepoch()`,
                    args: [row.tmdb_id, row.media_type, english, result.out],
                },
            ], 'write')

            translated += 1
            console.log(`  ✓ ${title.padEnd(44)} ${result.model.split('/').pop()}`)
            await new Promise((r) => setTimeout(r, 3000)) // 20 requests a minute
        }
    }

    if (stop) console.log(`\n  stopped: ${stop}; the rest waits for the next run`)
    console.log(`\n✓ copied ${copied} · translated ${translated} · no source ${skipped} · failed ${failed}`)
    if (failed && !translated) {
        console.error('::error::There were descriptions to translate and no free model answered.')
        process.exitCode = 1
    }
}

main().catch((e) => { console.error('✗ Backfill failed:', e?.message || e); process.exit(1) })
