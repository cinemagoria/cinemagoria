# JAFF 2026 — Awards

Audit trail for the palmarès of the 21st Jogja-NETPAC Asian Film Festival,
announced at the Closing Ceremony and Awarding Night on 5 December 2026.
Tracked in #643 (parent #633).

## What was seeded

19 rows in `festival_awards` for `festival_slug = 'jaff-2026'`, across 12 films
and 4 sections, bilingual on every row. Source: the festival's
[winners page](https://jaff-filmfest.org/award-winners/), cross-checked against
[Suara's report of the ceremony](https://yoursay.suara.com/entertainment/2026/12/05/221000/a-girl-unknown-sabet-golden-hanoman-desember-jani-borong-tiga-piala-di-jaff-2026).
The two agree on every winner they both list; Suara covers only the Hanoman
prizes and part of the Indonesian Screen Awards. Seeded by
`scripts/seed_jaff_2026_awards.mjs` in the festivals-support workspace.

| Section | Award | Film | Director | Recipient |
| --- | --- | --- | --- | --- |
| Main Competition | Golden Hanoman | A Girl Unknown | Zou Jing |  |
| Main Competition | Silver Hanoman | 9 Temples to Heaven | Sompot Chidgasornpongse |  |
| Main Competition | Special Mention: Main Competition | Roid | Mejbaur Rahman Sumon |  |
| Light of Asia | Golden Blencong | No Place Like Home | Shen Chieh Tsang |  |
| Light of Asia | Silver Blencong | The Bovine Comedy | Ratchapoom Boonbunchachoke |  |
| Light of Asia | Special Mention: Light of Asia | Golden Island | Arief Budiman |  |
| Indonesian Screen Awards | Best Indonesian Film | Jani Be Good | Ariani Darmawan | Meiske Taurisia, Muhammad Zaidy |
| Indonesian Screen Awards | Best Indonesian Director | Shattered Vows | Ferdinand Almi | Ferdinand Almi |
| Indonesian Screen Awards | Best Indonesian Performance | Ibuku | Eddie Cahyono | Christine Hakim |
| Indonesian Screen Awards | Best Indonesian Performance | Shattered Vows | Ferdinand Almi | Qataria Faradifa |
| Indonesian Screen Awards | Best Indonesian Screenplay | Jani Be Good | Ariani Darmawan | Ariani Darmawan, Cyntha Hariadi |
| Indonesian Screen Awards | Best Indonesian Cinematography | Shattered Vows | Ferdinand Almi | Alfahrozi Arrahman |
| Indonesian Screen Awards | Best Indonesian Production Design | Ibuku | Eddie Cahyono | Luki Janarko |
| Indonesian Screen Awards | Best Indonesian Editing | Jani Be Good | Ariani Darmawan | Ahmad Hasan Yuniardi |
| Indonesian Screen Awards | Best Indonesian Music | Coming Home | Bene Dion Rajagukguk | Viky Sianipar |
| Indonesian Screen Awards | Best Indonesian Sound Design | Shattered Vows | Ferdinand Almi | Risanggalih Aditya, Deddy Shaputra |
| Other Awards | NETPAC Award | Ah Girl | Ang Geck Geck Priscilla |  |
| Other Awards | Special Mention: NETPAC | Cherry and Virgin | Masanao Kawajiri |  |
| Other Awards | Geber Award | A Girl Unknown | Zou Jing |  |

Every winner is in the catalog with a TMDB entry, so every row has a `film_id`
and every card has a poster. The Golden Hanoman is the grand prize. The three
special mentions are flagged as honorable mentions.

### Naming

The carousel never shows the section. The festival's named prizes keep their
names in both languages (Golden and Silver Hanoman, Golden and Silver Blencong),
as the Spanish festival page already does. The Indonesian Screen Awards
categories carry "Indonesian" in the name, and the special mentions carry their
competition. Section names in Spanish follow the labels of the Spanish festival
page (`Competencia principal`). The longest name is 39 characters, inside the
carousel's 42-character budget. The one repeated name is Best Indonesian
Performance, which the festival gave to two actresses: both rows are marked as
a tie, so each card carries the "ex aequo" badge.

### Names that differ between sources

- The festival lists the Main Competition special mention as ROID; the award
  row uses the catalog title, Roid.
- The Indonesian title of Jani Be Good is Desember Jani (Suara); the award row
  uses the English title the catalog and the festival publish.
- The Best Indonesian Film goes to the film's producers, as the festival lists
  it; the director comes from the catalog.

## Out of scope

- The Amar Bank Audience Choice Award (Dust in Dawn).
- The JAFF-Student Award (Golden Island, which already has the Light of Asia
  special mention).
- The Indonesian Screen Awards' Best Poster (Secrets), which goes to the poster
  designers rather than the film.
- The JAFF Awards honors of 30 November (Tony Rayns, Nicholas Saputra, Sharifah
  Amani, Yunita Siregar and four institutions), which attach to people and
  organisations rather than titles.

## Frontend

No festival page change. `WinnersCarousel` has been wired on the festival page
since Batch 3 and started rendering as soon as the rows existed.

The JAFF entry leaves the homepage rotating banner, which is left with no
festival and renders nothing. It had already stopped showing at the end of the
closing day; the logo and pattern under `public/festivals/jaff/` stay. The
Spanish frontend gets the same change by direct commit.

## Verification

`/api/festival/jaff/awards` returns the 19 rows on both Cloud Run services,
localized on the Spanish one (`Mención Especial: Competencia principal`,
`Mejor Actuación Indonesia`, …), each with a poster and the two performance
rows flagged as a tie.

```sql
-- Seeded rows (expected: 19 rows, 19 with film_id, 19 with tmdb_id, 4 sections)
SELECT COUNT(*), COUNT(film_id), COUNT(tmdb_id), COUNT(DISTINCT award_section) FROM festival_awards
WHERE festival_slug = 'jaff-2026';
```
