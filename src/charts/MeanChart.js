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

function meanLine(data, isSmall, isVerbatim, label) {
  return pLine(label, '#2D72D2', [70, 100], data, isSmall, isVerbatim)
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

export function prepareMeanChart(readings, scale, locale, isSmall, isVerbatim, t) {
  const symbolPicker = getSymbolPicker(readings)
  const toSys = valueAtTime(symbolPicker, '#8ABBFF')('sys')
  const toDia = valueAtTime(symbolPicker, '#8ABBFF')('dia')
  const toMean = valueAtTime(symbolPicker, '#2D72D2', [60, 100], '#ac2f33')(
    r => Math.round(r.dia + (1/3) * (r.sys - r.dia))
  )
  const sys = readings.map(toSys)
  const dia = readings.map(toDia)
  const mean = readings.map(toMean)

  const meanLabel = t('mean')
  const rightMargin = locale === 'en' ? 32 : 48

  return {
    title: {
      show: true,
      text: t('meanArterialPressure'),
      textStyle: {
        fontWeight: 'normal',
        fontSize: 16
      }
    },
    legend: isSmall ? undefined : {
      right: rightMargin,
      icon: 'none',
      selectedMode: false,
      formatter: `${t('meanPressure')} = ${t('diastolic')} + (${t('systolic')} – ${t('diastolic')}) / 3`,
      data: [{name: meanLabel, textStyle: {color: '#999'}}]
    },
    animation: false,
    grid: {
      top: 37,
      left: 35,
      right: rightMargin,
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
          {gte: 60, lte: 100},
          {gt: 0, lt: 60, color: '#ac2f33'},
          {gt: 100, lt: 300, color: '#ac2f33'}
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
      meanLine(mean, isSmall, isVerbatim, meanLabel),
      sysLine(sys, isVerbatim),
      diaLine(dia, isVerbatim)
    ]
  }
}

const MeanChart = ({from, till, ...props}) => (
  <Chart chart="mean" from={from} till={till} prepareData={prepareMeanChart} {...props}/>
)

export default MeanChart