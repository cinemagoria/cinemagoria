import { defineEventHandler, getQuery } from 'h3'
import { fetchFestivalAwards } from '~~/server/utils/festivalAwards'

// cinemagoria-es serves Spanish text from the bilingual festival_awards table.
export default defineEventHandler((event) => fetchFestivalAwards(String(getQuery(event).year) === '2027' ? 'berlinale-2027' : 'berlinale-2026', 'es'))
