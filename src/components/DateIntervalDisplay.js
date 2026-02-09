import {useLocale} from '../app/store.js'
import {formatDateInterval, formatLongMonth, useDateFormatter} from '../app/dateFormat.js'
import {useTranslation} from 'react-i18next'
import {useMemo} from 'react'
import {LocalDate} from '@js-joda/core'

function intRange(start, end) {
  return Array(end - start + 1).fill(0).map((v, i) => start + i)
}

function findMaxStr(max, str) {
  return str.length > max.length ? str : max
}

function maxLenMonth(locale) {
  return intRange(1, 12).map(m => formatLongMonth(m, locale)).reduce(findMaxStr, '')
}

function maxLenMonthYear(formattedValue, locale) {
  const commaIndex = formattedValue.indexOf(',')
  if (commaIndex !== -1) {
    const maxMonth = maxLenMonth(locale)
    return maxMonth + formattedValue.slice(commaIndex)
  }
  return formattedValue
}

function dayMonth(withYear, locale, t, dateFormatter) {
  const today = LocalDate.now()
  const year = withYear ? today.year() - 1 : today.year()
  const start = LocalDate.of(year, 5, 28)
  const end = LocalDate.of(year, 6, 30)
  return formatDateInterval(start, end, locale, t, dateFormatter).text
}

function maxLenInterval(locale, t, dateFormatter) {
  const start = LocalDate.of(2023, 6, 26)
  const end = LocalDate.of(2024, 6, 26)
  return formatDateInterval(start, end, locale, t, dateFormatter).text
}

function getIntervalMeter(meter, formattedValue, locale, t, dateFormatter) {
  switch (meter) {
    case 'dayMonth': return dayMonth(false, locale, t, dateFormatter)
    case 'dayMonthYear': return dayMonth(true, locale, t, dateFormatter)
    case 'month': return maxLenMonth(locale)
    case 'monthYear': return maxLenMonthYear(formattedValue, locale)
    case 'year': return formattedValue
    case 'max': return maxLenInterval(locale, t, dateFormatter)
    default: return formattedValue
  }
}

const DateIntervalDisplay = ({from, till, concise}) => {
  const locale = useLocale().code
  const {t} = useTranslation()
  const dateFormatter = useDateFormatter()
  const formatted = formatDateInterval(from, till, locale, t, dateFormatter)
  const meterKind = concise ? formatted.meter : 'max'
  const getMeter = () => getIntervalMeter(meterKind, formatted.text, locale, t, dateFormatter) + '.'
  const meterInst = useMemo(getMeter, [meterKind])
  const meter = {'data-meter': meterInst}
  return <span className="date-interval-display" {...meter}>
    {formatted.text}
  </span>
}

export default DateIntervalDisplay