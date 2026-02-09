import {
  ChronoUnit,
  convert,
  DateTimeFormatter,
  DayOfWeek,
  Instant,
  LocalDate,
  LocalDateTime,
  LocalTime
} from '@js-joda/core'
import {useState} from 'react'
import {useIsMobile} from './hooks.js'

const TIME_FORMATTER = DateTimeFormatter.ofPattern('HH:mm')
const ISO_DATE_REGEX = /20[0-9][0-9]-(0[0-9]|10|11|12)-([0-2][0-9]|30|31)/

export const ALL_TIME_START = LocalDate.of(2000, 1, 1)
export const MIDNIGHT = LocalTime.of(0, 0, 0, 0)

function convertLocal(localDate, localTime) {
  if (localTime) {
    return convert(LocalDateTime.of(localDate, localTime))
  }
  return convert(localDate)
}

export function toJsDate(localDate, localTime) {
  return convertLocal(localDate, localTime).toDate()
}

export function toMillis(localDate, localTime) {
  return convertLocal(localDate, localTime).toEpochMilli()
}

export function fromMillis(millis) {
  const instant = Instant.ofEpochMilli(millis)
  return LocalDateTime.ofInstant(instant)
}

export function toIsoDate(localDate) {
  return localDate.format(DateTimeFormatter.ISO_LOCAL_DATE)
}

export function toIsoTime(localTime) {
  return localTime.format?.(TIME_FORMATTER)
}

export function getYearMonth(localDate) {
  const year = localDate.year()
  const month = localDate.monthValue()
  return [year, month]
}

export function getCurrentYearMonth() {
  const now = LocalDate.now()
  return {year: now.year(), month: now.monthValue()}
}

export function useLineChartDays() {
  return 14
}

export function useBarChartDays() {
  const isMobile = useIsMobile()
  return isMobile ? 7 : 7
}

function getRollingInterval(startFn) {
  const today = LocalDate.now()
  const start = startFn(today)
  return [start, today]
}

export function getRollingDays(days) {
  return getRollingInterval(today => today.minusDays(days))
}

export function getRollingWeek() {
  return getRollingInterval(today => today.minusWeeks(1))
}

export function getRollingFortnight() {
  return getRollingInterval(today => today.minusWeeks(2))
}

export function getRollingMonth() {
  return getRollingInterval(today => today.minusMonths(1))
}

export function getRollingQuarter() {
  return getRollingInterval(today => today.minusMonths(3))
}

export function getRollingYear() {
  return getRollingInterval(today => today.minusYears(1))
}

export function getLastMonth() {
  const today = LocalDate.now()
  const thisMonthStart = LocalDate.of(today.year(), today.month(), 1)
  const start = thisMonthStart.minusMonths(1)
  const end = thisMonthStart.minusDays(1)
  return [start, end]
}

export function getToday() {
  const today = LocalDate.now()
  return [today, today]
}

export function getYesterday() {
  const today = LocalDate.now()
  const yesterday = today.minusDays(1)
  return [yesterday, yesterday]
}

export function getThisMonth() {
  const today = LocalDate.now()
  const monthStart = LocalDate.of(today.year(), today.month(), 1)
  return [monthStart, today]
}

export function getThisYear() {
  const today = LocalDate.now()
  const yearStart = LocalDate.of(today.year(), 1, 1)
  return [yearStart, today]
}

export function isFullMonth(from, till) {
  if (from.year() === till.year() && from.monthValue() === till.monthValue() && from.dayOfMonth() === 1) {
    return from.lengthOfMonth() === till.dayOfMonth() || isToday(till)
  }
  return false
}

export function isWeek(from, till) {
  return from.until(till, ChronoUnit.DAYS) === 7
}

export function isFortnite(from, till) {
  return from.until(till, ChronoUnit.DAYS) === 14
}

export function isFirstDayOfYear(date) {
  return date.dayOfMonth() === 1 && date.monthValue() === 1
}

export function isLastDayOfYear(date) {
  return date.dayOfMonth() === 31 && date.monthValue() === 12
}

export function isSameMonth(date1, date2) {
  return isSameYear(date1, date2) && date1.monthValue() === date2.monthValue()
}

export function isCurrentMonth(date) {
  return isSameMonth(date, LocalDate.now())
}

export function isSameYear(date1, date2) {
  return date1.year() === date2.year()
}

export function isToday(date) {
  const today = LocalDate.now()
  return today.equals(date)
}

export function isFullYear(from, till) {
  return isSameYear(from, till) && isFirstDayOfYear(from) &&
    (isLastDayOfYear(till) || isToday(till))
}

export function useDateInterval(lastDays = 14) {
  const [start, today] = getRollingDays(lastDays)
  return useState([start, today])
}

export function belongsToInterval(localDate, from, till) {
  return localDate.compareTo(from) >= 0 && localDate.compareTo(till) <= 0
}

export function localTimeComparator() {
  return (a, b) => a.compareTo(b)
}

export function parseLocalDate(isoDateStr) {
  if (typeof isoDateStr === 'string' && isoDateStr.length === 10) {
    return LocalDate.parse(isoDateStr, DateTimeFormatter.ISO_LOCAL_DATE)
  }
}

export function getTimeOfDay(time) {
  const h = time.hour()
  if (h >= 4 && h < 12) {
    return 'morning'
  }
  else if (h >= 12 && h < 18) {
    return 'afternoon'
  }
  else if (h >= 18 && h <= 23) {
    return 'evening'
  }
  return 'night'
}

function isMonthInit(start, end) {
  return start.monthValue() === end.monthValue() && start.dayOfMonth() === 1 && isSameYear(start, end)
}

export function findPredefinedInterval([start, end], todayValue) {
  const today = todayValue ?? LocalDate.now()
  if (today.equals(end)) {
    if (isFortnite(start, end)) {
      return '2w'
    }
    else if (isWeek(start, end)) {
      return '1w'
    }
    else if (start.equals(end)) {
      return 'today'
    }
    else if (isMonthInit(start, end)) {
      return 'thisMonth'
    }
    else if (end.minusMonths(1).equals(start)) {
      return '1m'
    }
    else if (end.minusMonths(3).equals(start)) {
      return '1q'
    }
    else if (end.minusYears(1).equals(start)) {
      return '1y'
    }
    else if (end.minusDays(10).equals(start)) {
      return '10d'
    }
    else if (isFirstDayOfYear(start) && isSameYear(start, end)) {
      return 'thisYear'
    }
    else if (ALL_TIME_START.equals(start)) {
      return 'allTime'
    }
  }
  else if (isMonthInit(start, end) &&
    start.equals(today.withDayOfMonth(1).minusMonths(1)) &&
    end.equals(today.withDayOfMonth(1).minusDays(1)))
  {
    return 'lastMonth'
  }
  else if (start.equals(end) && today.minusDays(1).equals(start)) {
    return 'yesterday'
  }
}

export function isIsoDateStr(dateStr) {
  return typeof dateStr === 'string' && dateStr.match(ISO_DATE_REGEX)
}

export function isWeekend(localDate) {
  const dayOfWeek = localDate.dayOfWeek()
  return dayOfWeek === DayOfWeek.SATURDAY || dayOfWeek === DayOfWeek.SUNDAY
}

export function hasMonthBeforeDay(locale) {
  return new Intl.DateTimeFormat(locale, {day: 'numeric', month: 'short'}).formatToParts(new Date())[0].type === 'month'
}