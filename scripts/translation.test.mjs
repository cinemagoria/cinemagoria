// node --test scripts/translation.test.mjs
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createClient } from '@libsql/client'
import { callFreeModel, ensureModelTable, fetchFreeCatalogue, rankedModels } from '../server/utils/translation.ts'

const reply = (status, body) => { globalThis.fetch = async () => new Response(JSON.stringify(body), { status }) }
const call = (model = 'a/b:free') => callFreeModel('k', model, [], 100)

test('a busy provider is not the account running out', async () => {
    reply(429, { error: { code: 429, message: 'Provider returned error', metadata: { provider_name: 'X', limit_source: 'upstream_provider_shared_pool' } } })
    await assert.rejects(call(), { status: 429, accountQuota: false })
    reply(429, { error: { code: 429, message: 'Rate limit exceeded', metadata: { error_type: 'rate_limit_exceeded' } } })
    await assert.rejects(call(), { status: 429, accountQuota: true })
})

test('an error inside a 200 is an error, and a paid model is never called', async () => {
    reply(200, { error: { code: 502, message: 'upstream' } })
    await assert.rejects(call(), { status: 502, accountQuota: false })
    await assert.rejects(call('a/b'), /not a free model/)
})

test('the catalogue keeps only free models fit to translate', async () => {
    reply(200, { data: ['google/gemma-4-26b-a4b-it:free', 'google/gemma-4-31b-it', 'liquid/lfm-3-1.7b:free', '~z-ai/glm-latest:free', 'x/content-safety:free'].map((id) => ({ id })) })
    assert.deepEqual(await fetchFreeCatalogue(), ['google/gemma-4-26b-a4b-it:free'])
})

test('a failed model returns to the back of the line after an hour', async () => {
    const db = createClient({ url: ':memory:' })
    await ensureModelTable(db)
    const ago = (min) => new Date(Date.now() - min * 60_000).toISOString()
    for (const [id, usable, ms, at] of [['slow:free', 1, 900, ago(5)], ['failed-now:free', 0, 10, ago(5)], ['failed-before:free', 0, 20, ago(90)], ['fast:free', 1, 100, ago(5)]]) {
        await db.execute({ sql: 'INSERT INTO translation_models (id, usable, latency_ms, checked_at) VALUES (?,?,?,?)', args: [id, usable, ms, at] })
    }
    assert.deepEqual(await rankedModels(db), ['fast:free', 'slow:free', 'failed-before:free'])
})
