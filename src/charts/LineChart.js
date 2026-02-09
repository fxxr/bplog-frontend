import {getTargetMax} from '../app/scales.js'
import Chart from './Chart.js'
import {
  axisLine,
  getMaxX,
  getMinX,
  line,
  oneDayMillis,
  pulseLine,
  getSymbolPicker,
  valueAtTime,
  xAxisDateFormatter
} from './charts.js'

function pLine(name, color, normalRange, data, isMobile, isVerbatim) {
  return {
    ...line(name, color, data, false, l => l, isMobile, isVerbatim),
    markArea: {
      silent: true,
      itemStyle: {
        color: 'rgba(220,234,255,0.3)'
      },
      data: [
        [{yAxis: normalRange[0]}, {yAxis: normalRange[1]}]
      ]
    }
  }
}

function sysLine(data, normalSys, isMobile, isVerbatim) {
  return pLine('SYS', '#2D72D2', [100, normalSys], data, isMobile, isVerbatim)
}

function diaLine(data, normalDia, isMobile, isVerbatim) {
  return pLine('DIA', '#4C90F0', [60, normalDia], data, isMobile, isVerbatim)
}

export function prepareLineChart(readings, scale, locale, isMobile, isVerbatim) {
  const [normalSys, normalDia] = getTargetMax(scale)
  const symbolPicker = getSymbolPicker(readings)
  const sys = readings.map(valueAtTime(symbolPicker, '#2D72D2', normalSys, '#ac2f33')('sys'))
  const dia = readings.map(valueAtTime(symbolPicker, '#4C90F0', normalDia, '#ac2f33')('dia'))
  const pulse = readings.map(valueAtTime(symbolPicker, '#8ABBFF')('pulse'))

  return {
    animation: false,
    grid: {
      top: 17,
      left: 35,
      right: 41,
      bottom: 40
    },
    tooltip: {
      trigger: 'axis'
    },
    visualMap: [
      {
        show: false,
        seriesIndex: [0],
        pieces: [
          {gt: 0, lte: normalSys},
          {gt: normalSys, lt: 300, color: '#ac2f33'}
        ]
      },
      {
        show: false,
        seriesIndex: [1],
        pieces: [
          {gt: 0, lte: normalDia},
          {gt: normalDia, lt: 300, color: '#ac2f33'}
        ]
      }
    ],
    xAxis: {
      type: 'time',
      axisTick: {
        alignWithLabel: true
      },
      axisPointer: {
        show: true
      },
      minInterval: oneDayMillis(),
      axisLine: axisLine(),
      axisLabel: {
        hideOverlap: true,
        formatter: xAxisDateFormatter(locale),
        rich: {month: {fontWeight: 'bold'}}
      },
      min: getMinX(readings),
      max: getMaxX(readings),
      splitNumber: 10,
      splitLine: {
        show: true
      },
      boundaryGap: false,
    },
    yAxis: {
      type: 'value',
      interval: 10,
      min: 40,
      axisLine: axisLine(),
      axisTick: {
        show: true,
        alignWithLabel: true
      },
      splitLine: {
        show: true
      }
    },
    series: [
      sysLine(sys, normalSys, isMobile, isVerbatim),
      diaLine(dia, normalDia, isMobile, isVerbatim),
      pulseLine(pulse, false, false, isMobile, isVerbatim)
    ]
  }
}

const LineChart = ({chart = 'line', from, till, ...props}) => (
  <Chart chart={chart} from={from} till={till} prepareData={prepareLineChart} {...props}/>
)

export default LineChart