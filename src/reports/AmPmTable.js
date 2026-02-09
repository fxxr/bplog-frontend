import {LoadedTable} from '../components/Table.js'
import {useReadingsData} from '../app/readings.js'
import {useLocaleCode, useScale} from '../app/store.js'
import {findGrade} from '../app/scales.js'
import {prepareAmPmRows} from './reports.js'
import {LocalDate} from '@js-joda/core'
import {getIntlDateFormatter} from '../app/dateFormat.js'
import {cls, iff} from '../app/utils.js'
import {useTranslation} from 'react-i18next'
import {isWeekend} from '../app/dates.js'

function prepareAmPmLoader(loader, start, end) {
  if (!loader?.data?.rows) {
    return loader
  }
  const rows = prepareAmPmRows(loader.data.rows, start, end)
  return {...loader, data: {...loader.data, rows}}
}


function highlighted(value, field, scale) {
  if (field === 'pulse') {
    if (value > 100) {
      return {value: <span>{value}</span>, className: 'hl'}
    }
  }
  else {
    const grade = findGrade(field, value, scale)
    if (grade && grade.color !== 'low' && grade.color !== 'normal') {
      return {value: <span>{value}</span>, className: 'hl'}
    }
  }
  return <span>{value}</span>
}

const date = (attrs = {}) => ({...attrs, className: cls('date', attrs.className)})
const weekday = (date, value) => ({value, className: cls({weekend: isWeekend(date)})})

export const currentYearDate = (dateFormatter, t) => {
  const isMonthFirst = dateFormatter.isMonthBeforeDay
  const dateHeader = () => date({title: t('date'), colSpan: 4})
  const formatDay = date => isMonthFirst ? {value: date.dayOfMonth(), className: 'after-month'} : date.dayOfMonth()
  const formatMonth = date => isMonthFirst ? {value: dateFormatter.month(date), className: 'before-day'} : dateFormatter.month(date)

  const day = ['day', r => formatDay(r.date), iff(isMonthFirst, date, dateHeader)]
  const month = ['month', r => formatMonth(r.jsDate), iff(isMonthFirst, dateHeader, date)]
  const dmSep = ['dmSep', () => dateFormatter.dayMonthSeparator, date()]
  const wDay = ['weekday', r => weekday(r.date, dateFormatter.weekday(r.jsDate)), date()]
  return [isMonthFirst ? month : day, dmSep, isMonthFirst ? day : month, wDay]
}
export const prevYearDate = () => [
  ['date', r => r.date]
]

const columns = (scale, isCurrentYear, dateFormatter, t) => {
  return [
    ...(isCurrentYear ? currentYearDate(dateFormatter, t) : prevYearDate()),
    ['am/sys', r => highlighted(r.amSys, 'sys', scale)],
    ['am/dia', r => highlighted(r.amDia, 'dia', scale)],
    ['am/pulse', r => highlighted(r.amPulse, 'pulse', scale)],
    ['pm/sys', r => highlighted(r.pmSys, 'sys', scale)],
    ['pm/dia', r => highlighted(r.pmDia, 'dia', scale)],
    ['pm/pulse', r => highlighted(r.pmPulse, 'pulse', scale)],
    ['notes', r => r.notes]
  ]
}

export const AmPmTable = ({from, till}) => {
  const {t} = useTranslation()
  const scale = useScale()
  const locale = useLocaleCode()
  const dateFormatter = getIntlDateFormatter(locale)
  const isCurrentYear = LocalDate.now().year() === from.year()
  const loader = useReadingsData(from, till.plusDays(1), 'report-ampm')
  return <LoadedTable
    name="am-pm"
    className="am-pm-table"
    columns={columns(scale, isCurrentYear, dateFormatter, t)}
    loader={prepareAmPmLoader(loader, from, till)}
    getKey={r => r.date}
    options={{useNameClass: true}}
  />
}