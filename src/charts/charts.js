import {capitalize, inject, isArr, isStr} from '../app/utils.js'
import {fromMillis, toMillis} from '../app/dates.js'
import {formatMonthDay, formatShortMonth} from '../app/dateFormat.js'
import {LocalDate, LocalTime} from '@js-joda/core'
import LineChart from './LineChart.js'
import PieChart from './PieChart.js'
import ScatterChart from './ScatterChart.js'
import MeanChart from './MeanChart.js'
import PulsePressureChart from './PulsePressureChart.js'

export function line(name, color, data, labelAtBottom, handleEndLabel = l => l, isSmall, isVerbatim, smallSymbol) {
  return {
    name,
    type: 'line',
    smooth: true,
    symbol: 'circle',
    symbolSize: data.length > 40 || isSmall || smallSymbol ? 5 : 7,
    showSymbol: true,
    label: {
      show: true,
      position: labelAtBottom ? 'bottom' : 'top',
      fontSize: 10,
      minMargin: 20,
      ...inject(isVerbatim, {color: '#555'})
    },
    labelLayout: {
      hideOverlap: true
    },
    endLabel: handleEndLabel({
      show: true,
      fontSize: 10,
      formatter: p => p.seriesName,
      ...inject(isVerbatim, {color: '#999'})
    }),
    color,
    data
  }
}

export function pulseLine(pulse, labelAtBottom, hidePulseLabel, isMobile, isVerbatim, smallSymbol = false) {
  return {
    ...line('PULSE', '#8ABBFF', pulse, labelAtBottom, l => hidePulseLabel ? ({show: false}) : l, isMobile, isVerbatim, smallSymbol),
    lineStyle: {type: 'dashed', width: 1}
  }
}

export function formatIsoDate(isoDate, locale) { // 2024-05-25
  const localDate = typeof isoDate === 'string' ? LocalDate.parse(isoDate) : isoDate
  return formatMonthDay(localDate, locale)
}

export function axisLine() {
  return {
    show: true,
    lineStyle: {
      color: '#8b8c9a',
      width: 1,
      type: 'solid'
    }
  }
}

export function getMinX(readings) {
  return toMillis(readings.length > 0 ? readings[0].date : LocalDate.now(), LocalTime.of(0, 0, 0))
}

export function getMaxX(readings) {
  return toMillis(readings.length > 0 ? readings[readings.length - 1].date : LocalDate.now(), LocalTime.of(23, 59, 59))
}

export function valueAtTime(picker, color, norm, alertColor) {
  return field => (reading, i) => {
    const value = isStr(field) ? reading[field] : field(reading)
    const result = [toMillis(reading.date, reading.time), value]
    if (picker) {
      if (!picker.isIncluded(reading, i)) {
        const empColor = isArr(norm) ?
          (value >= norm[0] && value <= norm[1] ? color : alertColor) :
          (norm && value > norm ? alertColor : color)
        return ({
          value: result,
          label: {
            show: false
          },
          itemStyle: {
            color: 'transparent'
          },
          emphasis: {
            label: {
              show: true
            },
            itemStyle: {
              color: empColor
            }
          }
        })
      }
    }
    return result
  }
}

export function oneDayMillis() {
  return 24 * 60 * 60 * 1000
}

export function xAxisDateFormatter(locale) {
  return millis => {
    const localDateTime = fromMillis(Math.round(millis))
    const day = localDateTime.dayOfMonth()
    if (day === 1) {
      return `{month|${capitalize(formatShortMonth(localDateTime.monthValue(), locale, true))}}`
    }
    return String(day)
  }
}

function getSymbolFrequency(n) {
  return Math.round((n + 10) / 30)
}

export function getSymbolPicker(readings) {
  const n = readings.length
  const symbolFrequency = getSymbolFrequency(n)
  return {isIncluded: (reading, i) => n <= 30 || i % symbolFrequency === 0}
}

export function getChart(name, from, till, isSmall) {
  switch (name) {
    case 'line': return <LineChart key={name} from={from} till={till}/>
    case 'pie': return <PieChart key={name} from={from} till={till}/>
    case 'scatter': return <ScatterChart key={name} from={from} till={till}/>
    case 'mean': return <MeanChart key={name} from={from} till={till} isSmall={isSmall}/>
    case 'pp': return <PulsePressureChart key={name} from={from} till={till} isSmall={isSmall}/>
    default: throw new Error(`Unknown chart ${name}`)
  }
}

let echarts

export async function createEChart(canvasDiv) {
  if (!echarts) {
    echarts = await import('./chartLib.js')
  }
  return echarts.default.init(canvasDiv, null, {renderer: 'canvas', width: 525, height: 400})
}

export class Gradient {
  // id?: number
  // type: string
  // colorStops: GradientColorStop[]
  // global: boolean

  constructor(colorStops) {
    this.colorStops = colorStops || []
  }

  addColorStop(offset, color) {
    this.colorStops.push({offset, color})
  }
}

/**
 * x, y, x2, y2 are all percent from 0 to 1 when globalCoord is false
 */

export class LinearGradient extends Gradient {
  // type: 'linear'

  // x: number
  // y: number
  // x2: number
  // y2: number

  constructor(x, y, x2, y2, colorStops, globalCoord) {
    super(colorStops)

    // Should do nothing more in this constructor. Because gradient can be
    // declared by `color: {type: 'linear', colorStops: ...}`, where
    // this constructor will not be called.
    this.x = x == null ? 0 : x
    this.y = y == null ? 0 : y
    this.x2 = x2 == null ? 1 : x2
    this.y2 = y2 == null ? 0 : y2

    // Can be cloned
    this.type = 'linear'

    // If use global coord
    this.global = globalCoord || false
  }
}