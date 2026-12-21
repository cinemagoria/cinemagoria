import { dbExecute } from './db'

// Canonical festival slug ↔ festival_films.festival_name mapping, shared by
// /api/hero (embedded badges), /api/festival/status and films-batch so the
// three can never drift apart.
export const FESTIVAL_NAME_BY_SLUG: Record<string, string> = {
    sundance: 'Sundance Film Festival',
    berlinale: 'Berlinale Film Festival',
    rotterdam: 'Rotterdam Film Festival',
    slamdance: 'Slamdance Film Festival',
    sxsw: 'SXSW Film & TV Festival',
    romford: 'Romford Horror Festival',
    bifff: 'BIFFF',
    bafici: 'BAFICI',
    cannes: 'Cannes Film Festival',
    tribeca: 'Tribeca Festival',
    cuff: 'Calgary Underground Film Festival',
    kviff: 'Karlovy Vary International Film Festival',
    fantasia: 'Fantasia International Film Festival',
    frightfest: 'FrightFest',
    venice: 'Venice Film Festival',
    tiff: 'Toronto International Film Festival',
    locarno: 'Locarno Film Festival',
    bifan: 'BIFAN',
    biff: 'Busan International Film Festival',
    thessaloniki: 'Thessaloniki International Film Festival',
    cairo: 'Cairo International Film Festival',
    bars: 'Buenos Aires Rojo Sangre',
    jaff: 'Jogja-NETPAC Asian Film Festival',
    bfi: 'BFI London Film Festival',
    sitges: 'Sitges Film Festival',
    tallinn: 'Tallinn Black Nights Film Festival',
    mardelplata: 'Mar del Plata International Film Festival',
}

export const NAME_TO_SLUG: Record<string, string> = Object.fromEntries(
    Object.entries(FESTIVAL_NAME_BY_SLUG).map(([slug, name]) => [name, slug]),
)

// { cannes: { title, section }, kviff: { … }, … } for one title.
// NOTE: festival_films has no `section` column — `category` carries the
// section value (e.g. "QUINZAINE"); we expose it as `section` because that's
// what the Cannes badge-routing in Hero.vue reads.
export type FestivalStatus = Record<string, { title: string; section: string | null; year: number }>

// Editions after the default year whose page is live: their titles get the badge too, and the
// badge links to that edition. Add an edition here when its /festival/<slug>-<year> page ships.
const LATER_EDITIONS: Array<[festivalName: string, year: number]> = [
    ['Sundance Film Festival', 2027],
    ['Rotterdam Film Festival', 2027],
    ['Berlinale Film Festival', 2027],
]

export type MediaType = 'movie' | 'tv'

export function parseMediaType(value: unknown): MediaType | undefined {
    return value === 'movie' || value === 'tv' ? value : undefined
}

// One indexed query (idx_festival_films_tmdb_id) resolving festival
// membership for a batch of titles. Returns a map keyed by tmdb_id as string.
// TMDB numbers films and series separately, so one tmdb_id can be a film and
// an unrelated series: pass `mediaTypes` (tmdb_id → type) so a series row
// never badges the film that shares its number, and vice versa. A row is a
// series when its stored tmdb_data says `media_type: 'tv'`.
export async function getFestivalStatusByTmdbId(
    tmdbIds: Array<number | string>,
    year = 2026,
    mediaTypes?: Record<string, MediaType>,
): Promise<Record<string, FestivalStatus>> {
    const ids = [...new Set(tmdbIds.map(Number).filter((n) => Number.isFinite(n) && n > 0))]
    if (ids.length === 0) return {}

    const placeholders = ids.map(() => '?').join(', ')
    const later = LATER_EDITIONS.filter(([, y]) => y > year)
    const result = await dbExecute({
        // Ordered by year so the latest edition of a festival wins for a title in both.
        sql: `SELECT festival_name, festival_year, category, title, tmdb_id,
                     CASE WHEN json_valid(tmdb_data) THEN json_extract(tmdb_data, '$.media_type') END AS row_media_type
              FROM festival_films
              WHERE tmdb_id IN (${placeholders})
                AND (festival_year = ?${later.map(() => ' OR (festival_name = ? AND festival_year = ?)').join('')})
              ORDER BY festival_year`,
        args: [...ids, year, ...later.flat()],
    })

    const out: Record<string, FestivalStatus> = {}
    for (const row of result.rows as any[]) {
        const slug = NAME_TO_SLUG[row.festival_name as string]
        if (!slug) continue
        const key = String(row.tmdb_id)
        const wanted = mediaTypes?.[key]
        if (wanted && (row.row_media_type === 'tv' ? 'tv' : 'movie') !== wanted) continue
        if (!out[key]) out[key] = {}
        out[key][slug] = {
            title: row.title as string,
            section: (row.category || null) as string | null,
            year: Number(row.festival_year),
        }
    }
    return out
}
