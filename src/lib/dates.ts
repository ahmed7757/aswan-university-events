const CAIRO_TIME_ZONE = 'Africa/Cairo'
const CAIRO_DATE_PARTS_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: CAIRO_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})
const CAIRO_DATE_TIME_PARTS_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: CAIRO_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

function getCairoDateParts(value: Date) {
  const parts = CAIRO_DATE_PARTS_FORMATTER.formatToParts(value)
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]))
  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
  }
}

function cairoDateKey(value: Date) {
  const { year, month, day } = getCairoDateParts(value)
  return `${year.toString().padStart(4, '0')}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`
}

function getCairoUtcOffset(epochMilliseconds: number) {
  const parts = CAIRO_DATE_TIME_PARTS_FORMATTER.formatToParts(new Date(epochMilliseconds))
  const values = Object.fromEntries(parts.map((part) => [part.type, Number(part.value)]))
  const cairoAsUtc = Date.UTC(values.year, values.month - 1, values.day, values.hour, values.minute, values.second)
  return cairoAsUtc - epochMilliseconds
}

function firstInstantOfCairoDate(year: number, month: number, day: number) {
  const targetKey = `${year.toString().padStart(4, '0')}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`
  const utcMidnight = Date.UTC(year, month - 1, day)

  let candidate = utcMidnight
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const adjusted = utcMidnight - getCairoUtcOffset(candidate)
    if (adjusted === candidate) {
      if (cairoDateKey(new Date(candidate)) === targetKey) {
        return new Date(candidate)
      }
      break
    }
    candidate = adjusted
  }

  // A local midnight can be skipped during a clock change. Find the first
  // instant in that Cairo date rather than assuming it began at 00:00.
  let before = utcMidnight - 36 * 60 * 60 * 1000
  let after = utcMidnight + 36 * 60 * 60 * 1000

  while (after - before > 1) {
    const midpoint = Math.floor((before + after) / 2)
    if (cairoDateKey(new Date(midpoint)) < targetKey) {
      before = midpoint
    } else {
      after = midpoint
    }
  }

  return new Date(after)
}

export function getCairoDayRange(now: Date = new Date()) {
  if (Number.isNaN(now.getTime())) {
    throw new RangeError('Cannot determine Cairo day for an invalid date')
  }

  const { year, month, day } = getCairoDateParts(now)
  const nextDate = new Date(Date.UTC(year, month - 1, day + 1))

  return {
    gte: firstInstantOfCairoDate(year, month, day),
    lt: firstInstantOfCairoDate(nextDate.getUTCFullYear(), nextDate.getUTCMonth() + 1, nextDate.getUTCDate()),
  }
}

function parseBareCairoDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const check = new Date(Date.UTC(year, month - 1, day))

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null
  }

  return { year, month, day }
}

export function startOfCairoDate(value: string): Date {
  const date = parseBareCairoDate(value)
  if (!date) return new Date(value)

  return firstInstantOfCairoDate(date.year, date.month, date.day)
}

export function endOfCairoDate(value: string): Date {
  const date = parseBareCairoDate(value)
  if (!date) return new Date(value)

  const nextDate = new Date(Date.UTC(date.year, date.month - 1, date.day + 1))
  const nextStart = firstInstantOfCairoDate(
    nextDate.getUTCFullYear(),
    nextDate.getUTCMonth() + 1,
    nextDate.getUTCDate(),
  )

  return new Date(nextStart.getTime() - 1)
}

export function toCairoDateTimeLocal(value: Date | string): string {
  const parts = CAIRO_DATE_TIME_PARTS_FORMATTER.formatToParts(new Date(value))
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]))

  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`
}

export function parseCairoDateTimeLocal(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/.exec(value)

  // Anything that is not a bare wall-clock string (including values with an
  // explicit offset or trailing Z) keeps its existing meaning.
  if (!match) {
    return new Date(value)
  }

  const [, year, month, day, hour, minute, second = '0', fraction = '0'] = match
  const wallClockAsUtc = Date.UTC(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
    Number(fraction.padEnd(3, '0')),
  )
  const wallClock = new Date(wallClockAsUtc)

  if (
    wallClock.getUTCFullYear() !== Number(year) ||
    wallClock.getUTCMonth() !== Number(month) - 1 ||
    wallClock.getUTCDate() !== Number(day) ||
    wallClock.getUTCHours() !== Number(hour) ||
    wallClock.getUTCMinutes() !== Number(minute) ||
    wallClock.getUTCSeconds() !== Number(second)
  ) {
    return new Date(Number.NaN)
  }

  const firstGuess = wallClockAsUtc - getCairoUtcOffset(wallClockAsUtc)
  const adjusted = wallClockAsUtc - getCairoUtcOffset(firstGuess)
  // A repeated wall-clock time also matches the instant before the clock
  // change, so probe the offset from a few hours earlier as well. When a
  // DST change skips or repeats this wall-clock time, take the earlier
  // instant.
  const earlierGuess = wallClockAsUtc - getCairoUtcOffset(adjusted - 3 * 60 * 60 * 1000)
  const candidates = [firstGuess, adjusted, earlierGuess]
  const matching = candidates.filter(
    (candidate) => candidate + getCairoUtcOffset(candidate) === wallClockAsUtc,
  )

  return new Date(Math.min(...(matching.length > 0 ? matching : candidates)))
}

export function formatCairoDate(value: Date | string) {
  return new Date(value).toLocaleDateString('ar-EG', {
    timeZone: CAIRO_TIME_ZONE,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function cairoDateTimeParts(value: Date | string) {
  return new Intl.DateTimeFormat('ar-EG', {
    timeZone: CAIRO_TIME_ZONE,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).formatToParts(new Date(value)).reduce<Record<string, string>>((parts, part) => {
    parts[part.type] = part.value
    return parts
  }, {})
}

export function formatCairoDateRange(start: Date | string, end: Date | string) {
  const startParts = cairoDateTimeParts(start)
  const endParts = cairoDateTimeParts(end)
  const startDate = `${startParts.year}-${startParts.month}-${startParts.day}`
  const endDate = `${endParts.year}-${endParts.month}-${endParts.day}`
  const startTime = `${startParts.hour}:${startParts.minute} ${startParts.dayPeriod ?? ''}`.trim()
  const endTime = `${endParts.hour}:${endParts.minute} ${endParts.dayPeriod ?? ''}`.trim()

  if (startDate === endDate) {
    return `${startParts.day} ${startParts.month} ${startParts.year}، ${startTime} - ${endTime}`
  }

  return `${startParts.day} ${startParts.month} ${startParts.year}، ${startTime} - ${endParts.day} ${endParts.month} ${endParts.year}، ${endTime}`
}
