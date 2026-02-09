import pdfMake from 'pdfmake/build/pdfmake'
import pdfFonts from 'pdfmake/build/vfs_fonts'
import {getParamDisplayValue} from '../settings/additionalParameters.js'
import {getHighlighting} from '../app/readings.js'
import {isFn} from '../app/utils.js'
import {prepareLineChart} from '../charts/LineChart.js'
import {prepareMeanChart} from '../charts/MeanChart.js'
import {prepareScatterChart} from '../charts/ScatterChart.js'
import {preparePieChart} from '../charts/PieChart.js'
import {formatDateInterval} from '../app/dateFormat.js'
import {createEChart} from '../charts/charts.js'
import {preparePulsePressureChart} from '../charts/PulsePressureChart.js'
import {prepareAmPmRows} from './reports.js'

pdfMake.addVirtualFileSystem(pdfFonts)

const dotSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="10" height="10"><circle cx="128" cy="128" r="64" fill="currentColor" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/></svg>'
const ROWS_PER_PAGE_FIRST = 46
const ROWS_PER_PAGE = 48

function createPdfDocumentDefinition(name, age, dateInterval, pdfTables, pdfCharts, t) {
  return {
    pageSize: 'A4',
    pageMargins: [25, 15, 25, 15],
    footer: (page, pageCount) => ({text: t('pageInfo', {page, pageCount}), alignment: 'center'}),
    content: [
      {text: [
          {text: name, style: 'name'},
          '  ',
          {text: age, style: 'age'},
      ]},
      {text: dateInterval, style: 'dateInterval'},
      pdfTables,
      pdfCharts
    ],
    styles: {
      name: {
        fontSize: 15,
        marginBottom: 1
      },
      age: {
        fontSize: 13,
        marginBottom: 1,
        color: 'gray'
      },
      dateInterval: {
        fontsize: 13,
        marginBottom: 7,
        italics: true
      }
    },
    defaultStyle: {
      fontSize: 10,
    }
  }
}

function createPdfTables(headers, params, isAmPm, rows, formatters, scale, t) {
  if (isAmPm) {
    return amPmReadingsTable(rows, formatters, scale, t)
  }
  else {
    return splitTables(headers, params, rows, formatters, scale, t)
  }
}

function splitIntoPages(readings, rowsPerPageFirst, rowsPerPage) {
  const columns = slice(readings, i => i <= 1 ? rowsPerPageFirst : rowsPerPage)
  return slice(columns, 2)
}

function slice(arr, sliceSize) {
  return arr.reduce((acc, item) => {
    const size = isFn(sliceSize) ? sliceSize(Math.max(0, acc.length - 1)) : sliceSize
    if (acc.length === 0 || acc[acc.length - 1].length === size) {
      acc.push([item])
    }
    else {
      acc[acc.length - 1].push(item)
    }
    return acc
  }, [])
}

function splitTables(headers, params, readings, formatters, scale, t) {
  if (params.length === 0 || (params.length === 1 && params[0].name !== 'notes') && readings.length > ROWS_PER_PAGE_FIRST) {
    const pages = splitIntoPages(readings, ROWS_PER_PAGE_FIRST, ROWS_PER_PAGE)
    return pages.map((page, i) => {
      const pageBreak = i > 0 ? {pageBreak: 'before'} : {}
      if (page.length === 2) {
        return {
          columns: [page[0], page[1]].map(col =>
            readingsTable(headers, params, col, formatters, scale, t)
          ),
          columnGap: 15,
          ...pageBreak
        }
      }
      else {
        return readingsTable(headers, params, page[0], formatters, scale, t, pageBreak)
      }
    })
  }
  else {
    return readingsTable(headers, params, readings, formatters, scale, t)
  }
}

function amPmReadingsTable(rows, formatters, scale, t) {
  const amPm = formatters.time.isAmPm()
  const h = (titleKey, colSpan = 1, rowSpan = 1) =>
    ({text: t(titleKey), colSpan, rowSpan, alignment: 'center', bold: true})
  const vLines = [0, 1, 4, 7, 8]
  const hasLongNotes = rows.some(r => r.notes?.length > 30)
  return {
    style: 'readingsTable',
    table: {
      headerRows: 2,
      widths: ['auto', 25, 25, 'auto', 25, 25, 'auto', hasLongNotes ? 'auto' : 120],
      body: [
        [h('date', 1 , 2), h('am', 3), {}, {}, h('pm', 3), {}, {}, h('notes', 1, 2)],
        [{}, h('sys'), h('dia'), h('pulse'), h('sys'), h('dia'), h('pulse'), {}],
        ...rows.map(r => createAmPmRow(r, formatters, amPm, scale, t))
      ]
    },
    layout: {
      hLineWidth: (i, node) => i === 0 || i === 2 || i === node.table.body.length ? 1 : 0.5,
      vLineWidth: (i, _node) => vLines.includes(i) ? 1 : 0.5
    }
  }
}

function readingsTable(headers, params, readings, formatters, scale, t, pageBreak) {
  const amPm = formatters.time.isAmPm()
  return {
    style: 'readingsTable',
    table: {
      headerRows: 1,
      widths: ['auto', 'auto', 25, 25, 'auto', ...params.map(() => 'auto')],
      body: [
        headers.map((text, i) => ({text, alignment: i > 0 ? 'center' : 'left', bold: true})),
        ...readings.map(r => createRow(r, params, formatters, amPm, scale, t))
      ]
    },
    layout: {
      hLineWidth: (i, node) => i <= 1 || i === node.table.body.length ? 1 : 0.5,
      vLineWidth: (i, node) => i === 0 || i === node.table.widths.length ? 1 : 0.5
    },
    ...pageBreak
  }
}

function aligned(text, alignment) {
  return {text, alignment}
}

function createRow(reading, params, formatters, amPm, scale, t) {
  const formattedDate = formatters.date.format(reading.date)
  const formattedTime = formatters.time.format(reading.time)
  const highlighting = getHighlighting(reading.sys, reading.dia, reading.pulse, scale)
  const highlighted = (field, value) => field && highlighting[field] ? {...value, fillColor: highlighting[field]} : value
  const fields = [undefined, undefined, 'sys', 'dia', 'pulse']
  const main = [formattedDate, formattedTime, reading.sys, reading.dia, reading.pulse].map((text, i) =>
    highlighted(fields[i], {text, alignment: i === 1 && amPm ? 'right' : 'center'})
  )
  const additional = params.map(p => {
      const value = getParamDisplayValue(p, reading[p.name], t)
      const isDot = value === '•'
      const result = aligned(value, p.name === 'notes' ? 'left' : 'center')
    return isDot ? {svg: dotSvg, alignment: 'center', marginTop: 1} : result
  })
  return additional.length === 0 ? main : [...main, ...additional]
}

function createAmPmRow(row, formatters, amPm, scale) {
  const formattedDate = formatters.date.format(row.date)
  const highlightingAm = getHighlighting(row.amSys, row.amDia, row.amPulse, scale)
  const highlightingPm = getHighlighting(row.pmSys, row.pmDia, row.pmPulse, scale)
  const hl = [undefined, highlightingAm.sys, highlightingAm.dia, highlightingAm.pulse, highlightingPm.sys, highlightingPm.dia, highlightingPm.pulse]
  const highlighted = (value, index) => hl[index] ? {...value, fillColor: hl[index]} : value
  return [formattedDate, row.amSys, row.amDia, row.amPulse, row.pmSys, row.pmDia, row.pmPulse, row.notes].
    map((text, i) => highlighted({text, alignment: i === 7 ? 'left' : 'center'}, i))
}

async function drawCharts(charts, rows, scale, locale, isSmall, t) {
  const result = []
  for (const chart of charts) {
    const option = prepareChartData(chart, rows, scale, locale, isSmall, t)
    const canvasDiv = document.createElement('div')
    let echart = await createEChart(canvasDiv)
    echart.setOption(option)
    const canvas = canvasDiv.querySelector('canvas')
    const image = canvas.toDataURL('image/png', 1)
    const width = 525
    result.push(chart === charts[0] ? {image, width, marginTop: 20} : {image, width})
    echart.dispose()
    echart = null
  }
  return result
}

function prepareChartData(chart, readings, scale, locale, isSmall, t) {
  switch (chart) {
    case 'line': return prepareLineChart(readings, scale, locale, isSmall, true)
    case 'pie': return preparePieChart(readings, scale, locale, isSmall, true, t)
    case 'scatter': return prepareScatterChart(readings, scale, locale, isSmall, true, t)
    case 'mean': return prepareMeanChart(readings, scale, locale, isSmall, true, t)
    case 'pp': return preparePulsePressureChart(readings, scale, locale, isSmall, true, t)
  }
}

export async function exportToPdf(fileName, name, age, dateInterval, isAmPm, prepareData, charts, formatters, scale, locale, t, isSmall) {
  const {headers, params, rows} = await prepareData(dateInterval)
  const [from, till] = dateInterval
  const formattedDateInterval = formatDateInterval(from, till, locale, t, formatters.date, true).text
  const reportRows = isAmPm ? prepareAmPmRows(rows, from, till) : rows
  const pdfTables = createPdfTables(headers, params, isAmPm, reportRows, formatters, scale, t)
  const pdfCharts = charts.length > 0 ? await drawCharts(charts, rows, scale, locale, isSmall, t) : []
  const document = createPdfDocumentDefinition(name, age, formattedDateInterval, pdfTables, pdfCharts, t)
  const pdf = pdfMake.createPdf(document)
  pdf.download(fileName)
}