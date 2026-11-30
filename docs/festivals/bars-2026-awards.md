# BARS 2026 — Awards

Audit trail for the palmarès of the 27th BARS, published on 30 November 2026.
Tracked in #640 (parent #259).

## What was seeded

34 rows in `festival_awards` for `festival_slug = 'bars-2026'`, across 24 films
and the festival's four juried competitions, bilingual on every row. Source:
[Palmarés BARS 27](https://www.festivalrojosangre.com.ar/pamares-bars-27/).
Titles and names follow the catalog and TMDB where the post misspells them
(Revol Molina, Zemlji, Yumemonogatari).

| Section | Award | Film | Director | Recipient |
| --- | --- | --- | --- | --- |
| International Feature Competition | Best Feature Film | Familia teme enfrentar una nueva noche de terror | Cristian Ponce |  |
| International Feature Competition | Best Director | Familia teme enfrentar una nueva noche de terror | Cristian Ponce | Cristian Ponce |
| International Feature Competition | Best Screenplay | 11 | Paula Serra, Claudia Serra | Clara Esteban, Andrea Martínez, Pau Pujol |
| International Feature Competition | Best Actress | Los vampires | Craig Mitchell | Daniela Couso |
| International Feature Competition | Best Actor | Yumemonogatari: The living Dragon | Koichi Sakamoto, Yuji Shimomura, Kenji Tanigaki | Yasuaki Kurata |
| International Feature Competition | Best Special Effects | Meat Kills | Martijn Smits |  |
| International Feature Competition | Best Editing | 11 | Paula Serra, Claudia Serra |  |
| International Feature Competition | Best Production Design | Ithaqua | Casey Walker |  |
| International Feature Competition | Best Cinematography | Los vampires | Craig Mitchell |  |
| Ibero-American Feature Competition | Best Ibero-American Film | Mitra, apaga la luz para poder ver | Diego Bellocchio |  |
| Ibero-American Feature Competition | Best Ibero-American Director | El enigma de Franca Farmín | Octavio Revol Molina | Octavio Revol Molina |
| Ibero-American Feature Competition | Best Ibero-American Screenplay | El enigma de Franca Farmín | Octavio Revol Molina | Octavio Revol Molina |
| Ibero-American Feature Competition | Best Ibero-American Cinematography | Gummy | Javi Prada |  |
| Ibero-American Feature Competition | Best Ibero-American Actress | Mitra, apaga la luz para poder ver | Diego Bellocchio | Desirée Salgueiro |
| Ibero-American Feature Competition | Best Ibero-American Actor | Gummy | Javi Prada | Javier Botet |
| Ibero-American Feature Competition | Best Ibero-American Special Effects | Juego maldito | Carlos Marín |  |
| Ibero-American Feature Competition | Best Ibero-American Editing | La casa de los monstruos | David Hebrero |  |
| Ibero-American Feature Competition | Best Ibero-American Production Design | Los que vienen | Víctor Català |  |
| Argentine Feature Competition | Best Argentine Film | La noche que nunca termina | Fran Sanaz |  |
| Argentine Feature Competition | Best Argentine Director | O | Maximiliano Nery | Maximiliano Nery |
| Argentine Feature Competition | Best Argentine Screenplay | Olivera y Corman: Hollywood en Argentina | Martín Cataldi, José Tripodero | José Tripodero, Martín Cataldi |
| Argentine Feature Competition | Best Argentine Cinematography | La noche que nunca termina | Fran Sanaz | Manuel Elizalde |
| Argentine Feature Competition | Best Argentine Actress | La noche que nunca termina | Fran Sanaz | Inés Segurola |
| Argentine Feature Competition | Best Argentine Actor | O | Maximiliano Nery | Juanjo Suker |
| Argentine Feature Competition | Best Argentine Special Effects | Bruleferum | Martín De La Cruz | Melisa Ontivero |
| Argentine Feature Competition | Best Argentine Editing | La fábrica | Ramsés Tuzzio |  |
| Argentine Feature Competition | Best Argentine Production Design | O | Maximiliano Nery | Verónica Nieto |
| International Short Film Competition | Best International Short | CALM, el último cuento de Horacio Quiroga | María Ruisanchez |  |
| International Short Film Competition | Best Short Film Director | Eso que asusta | Jeff Zorrilla | Jeff Zorrilla |
| International Short Film Competition | Best Argentine Short | Almuerzo de cuervos | Lucas Delgado |  |
| International Short Film Competition | Best Short Film Screenplay | Robbery Cassette: Season of the Witch | Matías Zemlji |  |
| International Short Film Competition | Best Short Film Cinematography | Animalia | Marius Rolfsvåg |  |
| International Short Film Competition | Best Short Film Editing | The Belly | Jamie Hooper |  |
| International Short Film Competition | Best Short Film Performance | Hijos | Javier Altholz | Verónica Intile |

Every row has a `film_id`. Three winners have no TMDB entry (Bruleferum,
Robbery Cassette: Season of the Witch, Hijos) and take their
poster from the catalog. O was re-keyed on TMDB from 1817701 to 1822686 and its catalog row
was updated before seeding.

## Out of scope

Audience votes, jury special mentions, partner prizes (Fantlatam, Argentores,
DAC, AADA, ADF, APIMA, RAFMA) and the Fin de Semana Sangriento contest.

## Verification

```sql
-- Expected: 34 rows, 34 with film_id, 31 with tmdb_id, 4 sections
SELECT COUNT(*), COUNT(film_id), COUNT(tmdb_id), COUNT(DISTINCT award_section) FROM festival_awards
WHERE festival_slug = 'bars-2026';
```
