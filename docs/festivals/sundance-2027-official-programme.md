# Sundance 2027 — Official Programme (Batch 2)

Audit trail for the import of 14 December 2026, from the festival's press
releases. Tracked in #653 (parent #435).

## Why

The catalog held no rows for the 43rd Sundance Film Festival (21 – 31 January
2027, Boulder), the first 2027 edition the site covers. The festival announced
its feature and episodic lineup on 9 December 2026 and its Legacy program in
October.

## Source

The festival publishes a page per film at
`https://festival.sundance.org/program/film/<id>`, the `source_url` of the 2026
rows, and 2027 pages are already indexed. That site could not be read when this
ran, so the lineup was transcribed from the festival's own releases:

* [Feature film and episodic program](https://www.sundance.org/blogs/2027-sundance-film-festival-announces-feature-film-and-episodic-program-ahead-of-its-first-edition-in-boulder-colorado/),
  9 December 2026: 107 features and 9 episodic projects as the release counts
  them, plus 3 New Frontier films and 1 documentary short. Every entry gives
  section, title, directors and countries, and most fiction entries a cast.
* [Legacy programming](https://www.sundance.org/blogs/2027-sundance-film-festival-reveals-legacy-programming/),
  October 2026: 7 films and *Memento* (Legacy Special Events).

A press release is accepted as a source only when it covers most of the
catalog. These two list 125 titles; the 2026 programme scrape had 130.

The short film program (announced 14 December) and New Frontier installations
are not part of this batch.

## Identifiers

* `source_url` is the release that announced the title, **not** the film page.
* `source_id` is `sundance-2027-<title slug>`, not the festival's film id.
* `title` is the English title as the release prints it. *Girl Beast*
  (*Pigedyr*), *Margarethe Doesn't Want to Be Seen Dancing* (*Margarethe No
  Quiere Que La Vean Bailar*) and *BODY IN PLURAL* (*Telo u množini*) keep the
  other title for matching only.
* `director` is the release's credit; `description`, `image_url` and
  `runtime_minutes` come from TMDB.

The sync that later reads the programme pages replaces `source_url` with the
film page and adds the screenings. It matches existing rows by `source_id` and
keeps it, so no title is inserted twice.

## What was imported

`festival_name = 'Sundance Film Festival'`, `festival_year = 2027`, with
`category` carrying the festival's section names.

| Section | Announced | Imported |
| --- | ---: | ---: |
| Premieres | 30 | 30 |
| U.S. Dramatic Competition | 12 | 12 |
| U.S. Documentary Competition | 12 | 12 |
| World Cinema Dramatic Competition | 12 | 12 |
| World Cinema Documentary Competition | 12 | 12 |
| NEXT | 8 | 8 |
| Midnight | 8 | 8 |
| Legacy | 8 | 8 |
| Spotlight | 5 | 5 |
| Episodic | 5 | 2 |
| Episodic Pilot Showcase | 4 | 2 |
| Special Screenings | 4 | 3 |
| New Frontier | 3 | 3 |
| Family Matinee | 2 | 2 |
| **Total** | **125** | **119** |

Three rows are series and carry `media_type: 'tv'` in `tmdb_data` (*I Love
LA*, *Calvin Klein: Inside Out*, *bags*), so their badges resolve on series
pages only (#649). *I Love LA Season 2* points at the series entry.

### Not imported

Six titles have no confirmed TMDB entry. They stay in
`sundance_2027/review_remaining.csv` in the festivals-support workspace:

| Title | Section | Reason |
| --- | --- | --- |
| The Favoured | Episodic | No TMDB entry |
| If They Caught You | Episodic | A series with this title and a January 2027 date exists (tv/345689), but it lists no director or creator to confirm it |
| Up to No Good | Episodic | No TMDB entry |
| Belly Button | Episodic Pilot Showcase | No TMDB entry |
| Good Daughter | Episodic Pilot Showcase | No TMDB entry |
| A Spark of Creativity | Special Screenings | No TMDB entry (documentary short) |

## Matching rule

A match needs the same **director** (for a series: a creator or an episode
director), the same **title** (as printed, its other-language title, or a TMDB
translation or alternative title) and a release from 2025 to 2028 or none yet.
Legacy titles use a window around their original Sundance year. Where the
release lists a cast of two or more and TMDB has one, at least one name must be
shared. A title alone is never enough.

116 titles matched automatically. All 64 imported titles with a cast of two or
more in the release share names with their TMDB entry. Three more were
confirmed by hand; the ids are kept in `build_programme.py`:

* *View From the Floor*: movie/1873020, the 98-minute feature. The same
  directors have a 5-minute short of the same title from 2025 (movie/1403456).
* *The Lonely Woman*: movie/1586969. The release credits Boy Harsher, the duo
  of Jae Matthews and Augustus Muller, who are the TMDB directors; cast 6/6.
* *Age of Consent*: movie/1815381. The pilot exists as a movie and as series
  tv/345307 with the same IMDb id; the movie carries the Sundance release
  dates. Creators and cast 6/6.

## State after the import

* 119 titles in 14 sections, no screenings yet.
* All 119 rows carry `tmdb_id`, `tmdb_data`, `director` and `description`;
  105 carry `runtime_minutes`, 103 `imdb_id` and 47 a poster. Most entries are
  new on TMDB.

A rollback snapshot was written before the write. The import is
edition-scoped: the table went from 4,978 to 5,097 rows, all 119 new rows under
this festival and year, and Sundance 2026 keeps its 104 rows. A second run
changes nothing.

These rows are not shown anywhere yet: every Sundance query and the festival
badge lookup are pinned to 2026 until Batches 3 and 4.

## Verification queries

```sql
SELECT category, COUNT(*) AS titles, SUM(tmdb_id IS NOT NULL) AS with_tmdb
FROM festival_films
WHERE festival_name = 'Sundance Film Festival' AND festival_year = 2027
GROUP BY category ORDER BY titles DESC;

-- series rows (expect 3)
SELECT title, tmdb_id FROM festival_films
WHERE festival_name = 'Sundance Film Festival' AND festival_year = 2027
  AND json_extract(tmdb_data, '$.media_type') = 'tv';

-- the same TMDB entry twice in this edition (expect none)
SELECT tmdb_id, COUNT(*) AS n FROM festival_films
WHERE festival_name = 'Sundance Film Festival' AND festival_year = 2027
GROUP BY tmdb_id HAVING n > 1;
```
