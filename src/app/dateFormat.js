import {ChronoField, convert, LocalDate} from '@js-joda/core'
import {isFirstDayOfYear, isFullMonth, isFullYear, isToday, parseLocalDate, toJsDate} from './dates.js'
import {capitalize, isStr, transformIf} from './utils.js'
import {useLocaleCode} from './store.js'
import {useMemo} from 'react'


export function getIntlDateFormatter(locale) {
  const monthFormat = new Intl.DateTimeFormat(locale, {month: 'short'})
  const weekdayFormat = new Intl.DateTimeFormat(locale, {weekday: 'short'})
  const formattedDayMonth = new Intl.DateTimeFormat(locale, {day: 'numeric', month: 'short'}).formatToParts(new Date())
  const isMonthBeforeDay = formattedDayMonth?.[0]?.type === 'month'
  const dayMonthSeparator = formattedDayMonth?.[1]?.value ?? ' '
  const month = jsDate => trim3(fixRusMay(monthFormat.format(jsDate)))
  const weekday = jsDate => transformIf(isRu(locale), wd => wd.toLowerCase(), trim2(weekdayFormat.format(jsDate)))
  return {month, weekday, dayMonthSeparator, isMonthBeforeDay}
}

export function isMonthBeforeDay(locale) {
  const formattedDayMonth = new Intl.DateTimeFormat(locale, {day: 'numeric', month: 'short'}).formatToParts(new Date())
  return formattedDayMonth?.[0]?.type === 'month'
}

export function getDateFormatter(locale, customPattern) {
  if (customPattern) {
    const formatter = getLocalDateFormatter(customPattern)
    return {
      format: localDate => formatLocalDate(localDate, formatter),
      isMonthBeforeDay: () => isMonthBeforeDay(locale),
    }
  }
  else {
    const dateOptions = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }
    return {
      format: localDate => toJsDate(localDate).toLocaleDateString(locale, dateOptions),
      isMonthBeforeDay: () => isMonthBeforeDay(locale),
    }
  }
}

export function getTimeFormatter(locale, customPattern) {
  if (customPattern) {
    const formatter = getLocalTimeFormatter(customPattern)
    return {
      format(localTime) {
        return formatLocalTime(localTime, formatter)
      },
      isAmPm() {
        return customPattern.endsWith(' a')
      }
    }
  }
  else {
    const options = {
      hour: locale === 'en' || locale === 'en-US' ? 'numeric' : '2-digit',
      minute: '2-digit'
    }
    return {
      format(localTime) {
        return toJsDate(LocalDate.now(), localTime).toLocaleTimeString(locale, options)
      }
    }
  }
}

export function formatJsDateTime(jsDate, locale) {
  const timeOptions = {hour: '2-digit', minute: '2-digit'}
  return jsDate.toLocaleDateString(locale) + ' ' + jsDate.toLocaleTimeString(locale, timeOptions)
}

export function formatShortMonth(month, locale, inNominative) {
  const fix = inNominative ? (x => x) : fixRusMonth
  const res = fix(formatMonthName('short', month, locale))
  return res.length <= 3 ? res : res.substring(0, 3)
}

export function formatShortYear(year, locale) {
  if (locale === 'ru') {
    return `${year} г.`
  }
  return year
}

export function formatLongMonth(month, locale) {
  return capitalize(formatMonthName('long', month, locale))
}

export function formatLongYear(year, locale, t) {
  if (locale === 'ru') {
    return `${year} год`
  }
  return capitalize(t('year')) + ' ' + year
}

export function formatMonthName(size, month, locale) {
  const date = new Date(Date.UTC(2021, month - 1))
  return new Intl.DateTimeFormat(locale, {month: size}).format(date)
}

function formatLocalDate(localDate, dateFormatter) {
  return dateFormatter(localDate)
}

function formatLocalTime(localTime, timeFormatter) {
  return timeFormatter(localTime)
}

function handlePattern(pattern, valueChars) {
  return [...pattern].reduce((acc, c) => {
    const appendToPrev = () => acc.result[acc.result.length - 1] = acc.result[acc.result.length - 1] + c
    const isValueChar = valueChars.includes(c)
    if (isValueChar && c === acc.prevChar || !isValueChar && acc.prevIsLiteral) {
      appendToPrev()
    }
    else {
      acc.result.push(c)
    }
    acc.prevIsLiteral = !isValueChar
    acc.prevChar = c
    return acc
  }, {prevChar: '', prevIsLiteral: false, result: []}).result
}

function getLocalDateFormatter(pattern) {
  const dateChars = ['d', 'M', 'y']
  const groups = handlePattern(pattern, dateChars)
  return localDate => {
    const result = []
    for (const group of groups) {
      switch (group) {
        case 'd': result.push(String(localDate.dayOfMonth())); break
        case 'dd': result.push(String(localDate.dayOfMonth()).padStart(2, '0')); break
        case 'M': result.push(String(localDate.monthValue())); break
        case 'MM': result.push(String(localDate.monthValue()).padStart(2, '0')); break
        case 'MMM': result.push(localDate.month().toString()); break
        case 'yy': result.push(String(localDate.year() % 100)); break
        case 'yyyy': result.push(String(localDate.year())); break
        default: result.push(group); break
      }
    }
    return result.join('')
  }
}

function getLocalTimeFormatter(pattern) {
  const timeChars = ['h', 'H', 'm', 'a']
  const groups = handlePattern(pattern, timeChars)
  return localTime => {
    const result = []
    for (const group of groups) {
      switch (group) {
        case 'h': result.push(String(localTime.get(ChronoField.HOUR_OF_AMPM))); break
        case 'hh': result.push(String(localTime.get(ChronoField.HOUR_OF_AMPM)).padStart(2, '0')); break
        case 'H': result.push(String(localTime.hour())); break
        case 'HH': result.push(String(localTime.hour()).padStart(2, '0')); break
        case 'm': result.push(String(localTime.minute())); break
        case 'mm': result.push(String(localTime.minute()).padStart(2, '0')); break
        case 'a': result.push(localTime.hour() < 12 ? 'am' : 'pm'); break;
        default: result.push(group); break
      }
    }
    return result.join('')
  }
}

function fixRusMonth(month, full) {
  if (full) {
    const lcMonth = month.toLowerCase()
    switch (lcMonth) {
      case 'январь':
      case 'февраль':
      case 'апрель':
      case 'июнь':
      case 'июль':
      case 'сентябрь':
      case 'октябрь':
      case 'ноябрь':
      case 'декабрь':
        return lcMonth.substring(0, lcMonth.length - 1) + 'я'
      case 'март':
      case 'август':
        return lcMonth + 'а'
      case 'май':
        return 'мая'
      default:
        return lcMonth
    }
  }
  else {
    return month === 'май' ? 'мая' : month
  }
}

export function formatFullMonth(monthValue, locale) {
  const month = formatLongMonth(monthValue, locale)
  if (locale === 'ru') {
    return fixRusMonth(month, true)
  }
  return month
}

export function formatMonthDay(localDate, locale, full) {
  const monthValue = localDate.monthValue()
  const month = full ? formatLongMonth(monthValue, locale) : formatShortMonth(monthValue, locale)
  if (locale === 'ru') {
    return localDate.dayOfMonth() + ' ' + fixRusMonth(month, full)
  }
  return month + ' ' + localDate.dayOfMonth()
}

export function formatDateAndTime(localDateTime, locale) {
  if (!localDateTime) return undefined

  const jsDate = convert(localDateTime).toDate()
  const dateOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }
  const timeOptions = {
    hour: '2-digit',
    minute: '2-digit'
  }
  const date = jsDate.toLocaleDateString(locale, dateOptions)
  const time = jsDate.toLocaleTimeString(locale, timeOptions)
  return [date, time]
}

export function formatDate(date, locale) {
  const localDate = isStr(date) ? parseLocalDate(date) : date
  if (!localDate) return undefined

  const jsDate = convert(localDate).toDate()
  const dateOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }
  return jsDate.toLocaleDateString(locale, dateOptions)
}

function notThisYear(date, locale) {
  return date.year() === LocalDate.now().year() ? '' : formatShortYear(date.year(), locale)
}

function appendYear(interval, year) {
  return year ? `${interval}, ${year}` : interval
}

export function formatDateInterval(from, till, locale, t, dateFormatter, full) {
  if (from.year() === till.year()) {
    const year = full ? formatShortYear(from.year(), locale) : notThisYear(from, locale)
    if (from.monthValue() === till.monthValue()) {
      if (isFullMonth(from, till)) {
        const text = appendYear(formatLongMonth(from.monthValue(), locale), year)
        return {text, meter: year ? 'monthYear' : 'month'}
      }
      else if (from.equals(till)) {
        const text = formatMonthDay(from, locale, true)
        return {text, meter: 'dayMonth'}
      }
      else {
        const formattedMonth = full ? formatFullMonth(from.monthValue(), locale) : formatShortMonth(from.monthValue(), locale)
        const formattedDayInt = insertDatesSep(from.dayOfMonth(), till.dayOfMonth())
        const formattedDayMonth = dateFormatter.isMonthBeforeDay() ? `${formattedMonth} ${formattedDayInt}` : `${formattedDayInt} ${formattedMonth}`
        const text = appendYear(formattedDayMonth, year)
        return {text, meter: year ? 'dayMonthYear' : 'dayMonth'}
      }
    }
    else {
      if (isFullYear(from, till)) {
        const text = formatLongYear(from.year(), locale, t)
        return {text, meter: 'year'}
      }
      else {
        const start = formatMonthDay(from, locale, full)
        const end = formatMonthDay(till, locale, full)
        const text = appendYear(insertDatesSep(start, end), year)
        return {text, meter: year ? 'dayMonthYear' : 'dayMonth'}
      }
    }
  }
  else {
    if (from.year() === 2000 && isFirstDayOfYear(from) && isToday(till)) {
      const text = t('allTime')
      return {text, meter: 'allTime'}
    }
    const text = insertDatesSep(dateFormatter.format(from), dateFormatter.format(till))
    return {text, meter: 'numericalInterval'}
  }
}

export function getDateFormatPattern(locale, shortYear) {
  function getPatternForPart(part) {
    switch (part.type) {
      case 'day':
        return 'd'.repeat(part.value.length)
      case 'month':
        return 'M'.repeat(part.value.length)
      case 'year':
        return 'y'.repeat(shortYear ? 2 : part.value.length)
      case 'literal':
        return part.value
      default:
        console.log('Unsupported date part', part)
        return ''
    }
  }

  return new Intl.DateTimeFormat(locale).
  formatToParts(new Date('2024-01-01')).
  map(getPatternForPart).
  join('')
}

export function getTimeFormatPattern(locale) {
  function getPatternForPart(part) {
    switch (part.type) {
      case 'hour':
        return 'h'.repeat(part.value.length)
      case 'minute':
        return 'mm'
      case 'dayPeriod':
        return 'a'
      default:
        return ''
    }
  }
  const options = {hour: 'numeric', minute: 'numeric'}
  const [h, m, a] = new Intl.DateTimeFormat(locale, options).
  formatToParts(new Date('2024-01-01T01:23')).
  map(getPatternForPart).
  filter(v => v !== '')
  return a ? `${h}:${m} ${a}` : `${h.toUpperCase()}:${m}`
}

export function useDateTimeFormatters() {
  const date = useDateFormatter()
  const time = useTimeFormatter()
  return {date, time}
}

export function useDateTimeShortFormatters() {
  const date = useDateFormatter(true)
  const time = useTimeFormatter()
  return {date, time}
}

export function useDateTimeFormatter() {
  const {date, time} = useDateTimeFormatters()
  return {format: dateTime => {
      const dateValue = dateTime.toLocalDate()
      const timeValue = dateTime.toLocalTime()
      return `${date.format(dateValue)} ${time.format(timeValue)}`
  }}
}

export function useDateTimeShortFormatter() {
  const {date, time} = useDateTimeShortFormatters()
  return {format: dateTime => {
      const dateValue = dateTime.toLocalDate()
      const timeValue = dateTime.toLocalTime()
      return `${date.format(dateValue)} ${time.format(timeValue)}`
  }}
}

export function useDateFormatter(shortYear) {
  const locale = useLocaleCode()
  return useMemo(() => {
    const pattern = getDateFormatPattern(locale, shortYear)
    return getDateFormatter(locale, pattern)
  }, [locale, shortYear])
}

export function useTimeFormatter() {
  const locale = useLocaleCode()
  return useMemo(() => {
    const pattern = getTimeFormatPattern(locale)
    return getTimeFormatter(locale, pattern)
  }, [locale])
}

function insertDatesSep(start, end, ...rest) {
  const dayPart = start === end ? start : `${start} – ${end}`
  return dayPart + rest.map(a => ` ${a}`).join('')
}

function trim(count, str) {
  if (str?.length > count) {
    return str.substring(0, count)
  }
  return str
}

function trim2(str) {
  return trim(2, str)
}

function trim3(str) {
  return trim(3, str)
}

function isRu(locale) {
  return isStr(locale) && locale.startsWith('ru')
}

function fixRusMay(month) {
  return month === 'май' ? 'мая' : month
}