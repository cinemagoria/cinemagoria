import { defineEventHandler, getQuery } from 'h3'
import { fetchFestivalAwards } from '~~/server/utils/festivalAwards'

export default defineEventHandler((event) => fetchFestivalAwards(String(getQuery(event).year) === '2027' ? 'sundance-2027' : 'sundance-2026'))
