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
  const startTime = `${startParts.hour}:${startParts.minute}`
  const endTime = `${endParts.hour}:${endParts.minute}`

  if (startDate === endDate) {
    return `${startParts.day} ${startParts.month} ${startParts.year}، ${startTime} - ${endTime}`
  }

  return `${startParts.day} ${startParts.month} ${startParts.year}، ${startTime} - ${endParts.day} ${endParts.month} ${endParts.year}، ${endTime}`
}
