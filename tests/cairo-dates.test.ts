declare const describe: any
declare const it: any
declare const expect: any

import { endOfCairoDate, getCairoDayRange, parseCairoDateTimeLocal, startOfCairoDate, toCairoDateTimeLocal } from '@/lib/dates'

function countEventsStartingToday(now: Date, eventStarts: Date[]) {
  const { gte, lt } = getCairoDayRange(now)
  return eventStarts.filter((startAt) => startAt >= gte && startAt < lt).length
}

describe('Cairo day boundaries', () => {
  it('counts the full Cairo winter day around local midnight', () => {
    const now = new Date('2026-01-15T21:59:59.999Z')
    const range = getCairoDayRange(now)

    expect(range).toEqual({
      gte: new Date('2026-01-14T22:00:00.000Z'),
      lt: new Date('2026-01-15T22:00:00.000Z'),
    })
    expect(countEventsStartingToday(now, [
      new Date(range.gte.getTime() - 1),
      range.gte,
      new Date(range.lt.getTime() - 1),
      range.lt,
    ])).toBe(2)
  })

  it('counts the full Cairo summer day around local midnight', () => {
    const now = new Date('2026-07-15T20:59:59.999Z')
    const range = getCairoDayRange(now)

    expect(range).toEqual({
      gte: new Date('2026-07-14T21:00:00.000Z'),
      lt: new Date('2026-07-15T21:00:00.000Z'),
    })
    expect(countEventsStartingToday(now, [
      new Date(range.gte.getTime() - 1),
      range.gte,
      new Date(range.lt.getTime() - 1),
      range.lt,
    ])).toBe(2)
  })
})

describe('Cairo datetime-local round trip', () => {
  it('parses a winter wall-clock time as Africa/Cairo time', () => {
    expect(parseCairoDateTimeLocal('2026-12-22T10:00')).toEqual(
      new Date('2026-12-22T08:00:00.000Z'),
    )
  })

  it('parses a summer wall-clock time as Africa/Cairo time', () => {
    expect(parseCairoDateTimeLocal('2026-07-15T10:00')).toEqual(
      new Date('2026-07-15T07:00:00.000Z'),
    )
  })

  it('formats an instant as the Africa/Cairo wall-clock time', () => {
    expect(toCairoDateTimeLocal(new Date('2026-12-22T08:00:00.000Z'))).toBe(
      '2026-12-22T10:00',
    )
  })

  it('leaves an ISO string with Z unchanged', () => {
    expect(parseCairoDateTimeLocal('2026-12-22T08:00:00.000Z')).toEqual(
      new Date('2026-12-22T08:00:00.000Z'),
    )
  })

  it('round-trips wall-clock values', () => {
    for (const value of [
      '2026-01-15T00:30',
      '2026-07-15T23:45',
      '2026-12-22T10:00',
    ]) {
      expect(toCairoDateTimeLocal(parseCairoDateTimeLocal(value))).toBe(value)
    }
  })
})

describe('Cairo calendar-day filter bounds', () => {
  it('covers the whole winter day in Cairo', () => {
    const start = startOfCairoDate('2026-12-22')
    const end = endOfCairoDate('2026-12-22')

    expect(start).toEqual(new Date('2026-12-21T22:00:00.000Z'))
    expect(end).toEqual(new Date('2026-12-22T21:59:59.999Z'))
    expect(new Date('2026-12-21T22:30:00.000Z') >= start).toBe(true)
    expect(new Date('2026-12-21T21:59:00.000Z') >= start).toBe(false)
    expect(new Date('2026-12-22T21:45:00.000Z') <= end).toBe(true)
  })

  it('covers the whole summer day in Cairo', () => {
    const start = startOfCairoDate('2026-07-15')
    const end = endOfCairoDate('2026-07-15')

    expect(start).toEqual(new Date('2026-07-14T21:00:00.000Z'))
    expect(end).toEqual(new Date('2026-07-15T20:59:59.999Z'))
    expect(new Date('2026-07-14T21:30:00.000Z') >= start).toBe(true)
    expect(new Date('2026-07-15T20:45:00.000Z') <= end).toBe(true)
  })
})
