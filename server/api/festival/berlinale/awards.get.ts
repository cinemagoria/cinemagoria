import { defineEventHandler, getQuery } from 'h3'
import { fetchFestivalAwards } from '~~/server/utils/festivalAwards'

export default defineEventHandler((event) => fetchFestivalAwards(String(getQuery(event).year) === '2027' ? 'berlinale-2027' : 'berlinale-2026'))
