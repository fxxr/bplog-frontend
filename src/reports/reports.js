import {collapseSeries, getReadings} from '../services/readings.js'
import {additionalParameters, getParamDisplayValue} from '../settings/additionalParameters.js'
import {getTimeOfDay, isFirstDayOfYear, isFullMonth, isFullYear, isToday, toJsDate} from '../app/dates.js'
import {formatLongMonth, formatShortMonth, useDateTimeFormatters} from '../app/dateFormat.js'
import {getDemoReadingsInInterval, getDemoReportAge, getDemoReportName} from '../app/demo.js'
import {useField, useSelectedFromArray, useStatelessCheckBox} from '../app/fields.js'
import {useAppState, useIsDemoMode, useLocaleCode, useScale, useSeriesReducer, useSetAppState} from '../app/store.js'
import {useTranslation} from 'react-i18next'
import CheckBox from '../components/CheckBox.js'
import {capitalize, cls, exclude, include} from '../app/utils.js'
import TextField from '../components/TextField.js'
import {useIsMobile} from '../app/hooks.js'
import {useCallback} from 'react'
import ActionButton from '../components/ActionButton.js'
import {StatusLabel} from '../app/labels.js'
import {getItem, setItem} from '../app/storage.js'
import {LocalTime} from '@js-joda/core'

export const SIMPLE = 'simple'
export const AM_PM = 'amPm'
export const exportedCharts = ['line', 'pie', 'scatter', 'pp', 'mean']


export const ParamCheckBox = ({param, checkbox, t}) => {
  return <CheckBox label={t(param)} small {...checkbox}/>
}

export const ParamChooser = ({params}) => {
  const {t} = useTranslation()
  const setSelected = (paramName, selected) =>
    params.setSelected(selectedParams => (selected ? include : exclude)(paramName, selectedParams) )
  const checks = additionalParameters.map(p => p.name).map(p => {
      const checkbox = useStatelessCheckBox(p, params.selected.includes(p), checked => setSelected(p, checked))
      return <ParamCheckBox key={p} param={p} checkbox={checkbox} t={t}/>
    }
  )
  const allCheckbox = useStatelessCheckBox('all', params.isAll, params.toggleAll)
  return <div className={cls('readings-report-params readings-report-param-chooser')}>
    <label>{t('includeAdditionalParameters')}:</label>
    <ParamCheckBox key="all" param="all" checkbox={allCheckbox} t={t}/>
    {checks}
  </div>
}

export const ChartChooser = ({charts}) => {
  const {t} = useTranslation()
  const createCheckbox = c => {
    const checkbox = useStatelessCheckBox(c, charts.selected.includes(c), charts.toggle(c))
    return <ParamCheckBox key={c} param={`chart.${c}`} checkbox={checkbox} t={t}/>
  }
  const topChecks = ['line', 'pie', 'scatter'].map(createCheckbox)
  const bottomChecks = ['pp', 'mean'].map(createCheckbox)
  const basicCheckbox = useStatelessCheckBox('basic', charts.isBasic, charts.toggleBasic)
  return <div className="readings-report-params chart-chooser">
    <div className="chart-chooser-label">
      <label>{t('addCharts')}:</label>
      <ParamCheckBox key="basic" param="basic" checkbox={basicCheckbox} t={t}/>
    </div>
    <div className="chart-chooser-checks">
      <div className="checks-row">
        {topChecks}
      </div>
      <div className="checks-row">
        {bottomChecks}
      </div>
    </div>
  </div>
}

export const NameAge = ({name, age}) => {
  const {t} = useTranslation()
  const isDemo = useIsDemoMode()
  const storeName = () => !isDemo && saveReportName(name.value)
  const storeAge = () => !isDemo && saveReportAge(age.value)

  return <span className="reports-name-age">
    <TextField placeholder={t('name')} {...name.props} onBlur={storeName}/>
    <TextField placeholder={t('age')} {...age.props} onBlur={storeAge}/>
  </span>
}

export const ExportTo = ({name, age, dateInterval, params, charts, reportType, csvEnabled = false}) => {
  const {t} = useTranslation()
  const formatters = useDateTimeFormatters()
  const scale = useScale()
  const locale = useLocaleCode()
  const setAppState = useSetAppState()
  const appState = useAppState()
  const isMobile = useIsMobile()
  const isDemo = useIsDemoMode()
  const seriesReducer = useSeriesReducer()
  const isAmPm = reportType === AM_PM
  const isExporting = appState === 'exporting'
  const runExport = useCallback(async exportFn => {
    setAppState('exporting')
    await exportFn()
    setAppState('running')
  }, [])
  const runExportToPdf = () => runExport(async () => {
    const {exportToPdf} = await import('./pdf.js')
    const prepareRows = dateInterval => prepareData(dateInterval, params.selected, isAmPm, t, isDemo, true, seriesReducer)
    exportToPdf(
      getFileName(dateInterval, isAmPm),
      name.value,
      age.value,
      dateInterval,
      isAmPm,
      prepareRows,
      charts.selected,
      formatters,
      scale,
      locale,
      t,
      isMobile
    )
  })
  const runExportToCsv = () => runExport(async () => exportToCsv(dateInterval, params.selected, formatters, t, isDemo, seriesReducer))
  return <span className="reports-export-to">
    <label>{t('exportTo')}:</label>
    <ActionButton onClick={runExportToPdf} disabled={isExporting} medium>PDF</ActionButton>
    {csvEnabled ? <ActionButton onClick={runExportToCsv} disabled={isExporting || isAmPm} medium>CSV</ActionButton> : null}
  </span>
}

export const ExportingStatus = () => {
  const appState = useAppState()
  const isExporting = appState === 'exporting'
  return isExporting ? <StatusLabel inline/> : null
}

export function useReportConfFields() {
  const {t} = useTranslation()
  const isDemo = useIsDemoMode()
  const name = useField('reportName', isDemo ? getDemoReportName(t) : getStoredReportName())
  const age = useField('reportAge', isDemo ? getDemoReportAge(t) : getStoredReportAge())
  const params = useSelectedFromArray(additionalParameters.map(p => p.name))
  const charts = useSelectedFromArray(exportedCharts, ['line', 'scatter', 'pie'])
  return {name, age, params, charts}
}

export async function exportToCsv(dateInterval, selectedParams, formatters, t, isDemo, seriesReducer) {
  const {headers, params, rows: readings} = await prepareData(dateInterval, selectedParams, false, t, isDemo, seriesReducer)
  const rows = readings.map(r => readingToRow(r, params, formatters, t))
  const csvDataUrl = makeCsv(headers, rows)

  const filename = getFileName(dateInterval)
  downloadCsv(csvDataUrl, filename)
}

function getFileName(dateInterval, isAmPm) {
  const dates = getDateIntervalForFileName(dateInterval)
  return `blood_pressure${isAmPm ? '_am_pm' : ''}_${dates.includes('_') ? '_' : ''}${dates}`
}

function getDateIntervalForFileName(dateInterval) {
  const [from, till] = dateInterval
  if (from.year() === till.year()) {
    const year = from.year()
    if (from.monthValue() === till.monthValue()) {
      if (isFullMonth(from, till)) {
        const monthName = formatLongMonth(from.monthValue(), 'en').toLowerCase()
        return `${year}_${monthName}`
      }
      else {
        const monthName = formatShortMonth(from.monthValue(), 'en').toLowerCase()
        return `${year}_${monthName}_${from.dayOfMonth()}_${till.dayOfMonth()}`
      }
    }
    else {
      if (isFullYear(from, till)) {
        return `${year}`
      }
      else {
        const startMonth = formatShortMonth(from.monthValue(), 'en').toLowerCase()
        const endMonth = formatShortMonth(till.monthValue(), 'en').toLowerCase()
        return `${year}_${from.dayOfMonth()}${startMonth}_${till.dayOfMonth()}${endMonth}`
      }
    }
  }
  else {
    if (from.year() === 2000 && isFirstDayOfYear(from) && isToday(till)) {
      return 'all'
    }
    const startMonth = formatShortMonth(from.monthValue(), 'en').toLowerCase()
    const endMonth = formatShortMonth(till.monthValue(), 'en').toLowerCase()
    return `${from.dayOfMonth()}${startMonth}${from.year()}_${till.dayOfMonth()}${endMonth}${till.year()}`
  }
}

async function prepareData(dateInterval, selectedParams, isAmPm, t, isDemo, isPdf, seriesReducer) {
  const consumer = `report-${isAmPm ? 'ampm-' : ''}${isPdf ? 'pdf' : 'csv'}`
  if (isAmPm) {
    const [from, till] = [dateInterval[0], dateInterval[1].plusDays(1)]
    const rows = isDemo ?
      getDemoReadingsInInterval(from, till).rows :
      collapseSeries((await getReadings(from, till, consumer)).rows, seriesReducer)
    return {rows}
  }
  else {
    const params = additionalParameters.filter(p => selectedParams.includes(p.name))
    const headerFields = ['date', 'time', 'sys', 'dia', 'pulse', ...params.map(p => p.name)]
    const headers = headerFields.map(key => t(key))
    const [from, till] = dateInterval
    const rows = isDemo ?
      getDemoReadingsInInterval(from, till).rows :
      collapseSeries((await getReadings(from, till, consumer)).rows, seriesReducer)
    return {headers, params, rows}
  }
}

function readingToRow(reading, params, formatters, t) {
  const formattedDate = formatters.date.format(reading.date)
  const formattedTime = formatters.time.format(reading.time)
  return [
    formattedDate,
    formattedTime,
    reading.sys,
    reading.dia,
    reading.pulse,
    ...params.map(p => getParamDisplayValue(p, reading[p.name], t))
  ]
}

export function getStoredReportName() {
  return getItem('reportName') || ''
}

export function getStoredReportAge() {
  return getItem('reportAge') || ''
}

export function saveReportName(name) {
  try {
    setItem('reportName', name)
  }
  catch(e) {
    console.error(e)
  }
}

export function saveReportAge(age) {
  try {
    setItem('reportAge', age)
  }
  catch(e) {
    console.error(e)
  }
}

function makeCsv(header, data) {
  const quoteComma = field => typeof field === 'string' && field.includes(',') && !field.startsWith('"') ? `"${field}"` : field
  const quoteDoubleQuotes = field => typeof field === 'string' && field.includes('"') ? field.replaceAll('"', '""') : field
  const makeRow = fields => fields.map(quoteDoubleQuotes).map(quoteComma).join(',')
  const makeRows = rows => rows.map(makeRow).join('\n')
  const csv = makeRows([header, ...data])
  const csvData = 'data:text/csv;charset=utf-8,' + csv
  return encodeURI(csvData)
}

function downloadCsv(csv, filename) {
  download(csv, `${filename}.csv`, 'text/csv')
}

function download(data, filename) {
  const a = document.createElement('a')
  a.href = data
  a.download = filename
  a.target = '_blank'
  a.click()
}

function mergeAttrs(r, prev, shouldMerge) {
  const {notes, irregularHeartbeat, medication} = r
  if (shouldMerge) {
    return {
      notes: [prev.notes, notes].filter(Boolean).join('\n'),
      irregularHeartbeat: irregularHeartbeat || prev.irregularHeartbeat,
      medication: medication || prev.medication
    }
  }
  return {notes, irregularHeartbeat, medication}
}

export function prepareAmPmRows(rows, start, end) {
  const reducer = (acc, r) => {
    const timeOfDay = getTimeOfDay(r.time)
    const date = timeOfDay === 'night' ? r.date.minusDays(1) : r.date
    const jsDate = timeOfDay === 'night' ? toJsDate(date, LocalTime.of(21, 0)) : r.jsDate
    const amOrPm = getAmOrPm(timeOfDay)
    const rValues = {sys: r.sys, dia: r.dia, pulse: r.pulse}
    const values = joinValues(date, amOrPm, rValues, acc.last)
    const amPmValues = ['sys', 'dia', 'pulse'].
      reduce((obj, field) => ({...obj, [`${amOrPm}${capitalize(field)}`]: values[field]}), {})

    const {result} = acc
    const mergingWithLast = result.length > 0 && result[result.length - 1].date.equals(date)
    const prev = mergingWithLast ? result[result.length - 1] : {}
    const attrs = mergeAttrs(r, prev, mergingWithLast)
    const row = {date, jsDate, ...prev, ...amPmValues, ...attrs}
    const last = {date, [amOrPm]: values}
    if (mergingWithLast) {
      result[result.length - 1] = row
    }
    else {
      result.push(row)
    }
    return {last, result}
  }
  const checkDates = row => row.date.compareTo(start) >= 0 && row.date.compareTo(end) <= 0
  return rows.reduce(reducer, {result: []}).result?.filter(checkDates)
}

function getAmOrPm(timeOfDay) {
  return timeOfDay === 'morning' ? 'am' :
    (timeOfDay === 'evening' || timeOfDay === 'night' ? 'pm' : '')
}

function joinValues(date, amOrPm, values, last) {
  if (last && last.date.equals(date) && last[amOrPm]) {
    return mergeValues(last[amOrPm], values)
  }
  return values
}

function mergeValues(a, b) {
  const fn = Math.min
  return {sys: fn(a.sys, b.sys), dia: fn(a.dia, b.dia), pulse: fn(a.pulse, b.pulse)}
}