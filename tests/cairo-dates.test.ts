declare const describe: any
declare const it: any
declare const expect: any

import { getCairoDayRange, parseCairoDateTimeLocal, toCairoDateTimeLocal } from '@/lib/dates'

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
