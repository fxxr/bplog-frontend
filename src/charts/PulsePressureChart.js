import Chart from './Chart.js'
import {
  axisLine,
  getMaxX,
  getMinX,
  getSymbolPicker,
  line,
  oneDayMillis,
  valueAtTime,
  xAxisDateFormatter
} from './charts.js'
import {inject} from '../app/utils.js'

function pLine(name, color, normalRange, data, isSmall, isVerbatim) {
  return {
    ...line(name, color, data, false, l => l, isSmall, isVerbatim),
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

function pulsePressureLine(data, isSmall, isVerbatim, label) {
  return pLine(label, '#2D72D2', [30, 50], data, isSmall, isVerbatim)
}

function subtleLine(name, data, isVerbatim) {
  return {...line(name, '#8ABBFF', data, false, l => ({...l, color: '#BBB'}), false, isVerbatim),
    symbolSize: 4,
    label: {show: true, position: 'top', fontSize: 8, ...inject(isVerbatim, {color: '#aaa'})},
    lineStyle: {type: 'dashed', width: 0.5}
  }
}

function sysLine(sys, isVerbatim) {
  return subtleLine('SYS', sys, isVerbatim)
}

function diaLine(dia, isVerbatim) {
  return {...subtleLine('DIA', dia, isVerbatim), isVerbatim, label: {show: true, position: 'bottom', fontSize: 8, ...inject(isVerbatim, {color: '#aaa'})}}
}

export function preparePulsePressureChart(readings, scale, locale, isSmall, isVerbatim, t) {
  const symbolPicker = getSymbolPicker(readings)
  const toSys = valueAtTime(symbolPicker, '#8ABBFF')('sys')
  const toDia = valueAtTime(symbolPicker, '#8ABBFF')('dia')
  const toPulsePressure = valueAtTime(symbolPicker, '#2D72D2', [40, 60], '#ac2f33')(
    r => r.sys - r.dia
  )
  const sys = readings.map(toSys)
  const dia = readings.map(toDia)
  const pulsePressure = readings.map(toPulsePressure)

  const pulsePressureLabel = t('pulsePressure').replace(' ', '\n')

  return {
    title: {
      show: true,
      text: t('pulsePressure'),
      textStyle: {
        fontWeight: 'normal',
        fontSize: 16
      }
    },
    legend: isSmall ? undefined : {
      right: 60,
      icon: 'none',
      selectedMode: false,
      formatter: `${t('pulsePressure')} = ${t('systolic')} – ${t('diastolic')}`,
      data: [{name: pulsePressureLabel, textStyle: {color: '#999'}}]
    },
    animation: false,
    grid: {
      top: 37,
      left: 35,
      right: 60,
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
          {gt: 39, lt: 61},
          {gt: 0, lte: 39, color: '#ac2f33'},
          {gte: 61, lt: 300, color: '#ac2f33'}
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
      min: 0,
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
      pulsePressureLine(pulsePressure, isSmall, isVerbatim, pulsePressureLabel),
      sysLine(sys, isVerbatim),
      diaLine(dia, isVerbatim)
    ]
  }
}

const PulsePressureChart = ({from, till, ...props}) => (
  <Chart chart="pp" from={from} till={till} prepareData={preparePulsePressureChart} {...props}/>
)

export default PulsePressureChart