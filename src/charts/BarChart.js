import Chart from './Chart.js'
import {getRollingDays} from '../app/dates.js'
import {formatJsDateTime} from '../app/dateFormat.js'
import {
  axisLine,
  getMaxX,
  getMinX,
  LinearGradient,
  oneDayMillis,
  pulseLine,
  valueAtTime,
  xAxisDateFormatter
} from './charts.js'
import {
  getGradeAt,
  getNormalGrade,
  findGrade,
  findMiddleGrade,
  getGradeColor,
  getUpperGrade
} from '../app/scales.js'


function paintSegments(segments, totalHeight) {
  if (segments.length === 0) {
    return []
  }
  else if (segments.length === 1) {
    const [, grade] = segments[0] 
    const color = getGradeColor(grade.color)
    return [
      {offset: 0, color},
      {offset: 1, color}
    ]
  }
  else {
    const normalized = segments.map(([segmentSize, grade]) => [segmentSize / totalHeight, grade])
    return normalized.toReversed().reduce((acc, [segmentSize, grade]) => {
      const color = getGradeColor(grade.color)
      const [start, arr] = acc
      const end = start + segmentSize
      const isFinal = Math.abs(1 - end) < 0.0001
      const offset = isFinal ? 1 : Math.min(Math.max(0, end - 0.00001), 1)
      return [end, [
        ...arr,
        {offset: start, color},
        {offset: offset, color}
      ]]
    }, [0, []])[1]
  }
}

function calcSegmentTotal(segments) {
  return segments.reduce((acc, [size]) => acc + size, 0)
}

function bars(sysArr, diaArr, scale) {
  const data = []
  const normalGrade = getNormalGrade(scale)
  const maxGrade = getUpperGrade(scale)
  const normalMin = normalGrade.dia
  const normalMax = normalGrade.sys
  for (let i = 0; i < sysArr.length; i++) {
    const sys = sysArr[i][1]
    const dia = diaArr[i][1]
    const height = sys - dia
    const sysGrade = findGrade('sys', sys, scale)
    const diaGrade = findGrade('dia', dia, scale)
    const segments = []
    const upperGrade = sysGrade.index >= diaGrade.index ? sysGrade : diaGrade
    const lowerGrade = diaGrade.index <= sysGrade.index ? diaGrade : sysGrade
    if (sysGrade.index < normalGrade.index) {
      segments.push([height, sysGrade])
    }
    else if (upperGrade.index === lowerGrade.index && upperGrade.index === maxGrade.index) {
      segments.push([sys - dia, upperGrade])
    }
    else if (upperGrade.index - lowerGrade.index === 1 && upperGrade.index === maxGrade.index) {
      const half = Math.round((sys - dia) / 2)
      segments.push([half, diaGrade])
      segments.push([half, sysGrade])
    }
    else {
      const middleGrade = dia < normalMax ? normalGrade : findMiddleGrade(dia, scale)
      const middleMin = middleGrade.dia ?? middleGrade.diaRange[0]
      const middleMax = middleGrade.sys ?? 250

      if (diaGrade.index < normalGrade.index) {
        segments.push([normalMin - dia, diaGrade])
        segments.push([Math.min(normalMax, sys) - normalMin, normalGrade])
      }
      else {
        if (dia > middleMin) {
          const diaAvailableHeight = Math.min(middleMax, sys) - dia
          let start = middleMin
          const diaSegments = []
          for (let j = middleGrade.index + 1; j <= diaGrade.index; j++) {
            const grade = getGradeAt(j, scale)
            const end = Math.min(dia, grade.dia || 250)
            diaSegments.push([end - start, grade])
            start = end
          }
          const diaReqHeight = calcSegmentTotal(diaSegments)
          const diaNormalizedSegments = diaReqHeight > diaAvailableHeight ?
            diaSegments.map(([size, stage]) => [size * diaAvailableHeight / diaReqHeight, stage]) :
            diaSegments
          const normalSegmentSize = diaAvailableHeight - calcSegmentTotal(diaNormalizedSegments)
          segments.push(...diaNormalizedSegments.toReversed())
          if (normalSegmentSize > 0) {
            segments.push([normalSegmentSize, normalGrade])
          }
        }
        else {
          if (middleGrade.index > normalGrade.index) {
            segments.push([middleMin - dia, getGradeAt(middleGrade.index - 1, scale)])
          }
          segments.push([Math.min(middleMax, sys) - middleMin, middleGrade])
        }
      }

      if (sysGrade.index > middleGrade.index) {
        let start = middleMax
        for (let j = middleGrade.index + 1; j <= sysGrade.index; j++) {
          const grade = getGradeAt(j, scale)
          const end = Math.min(sys, grade.sys || 1000)
          segments.push([end - start, grade])
          start = end
        }
      }
    }
    const colors = paintSegments(segments, height)
    const coloredBar = {
      value: [sysArr[i][0], height, colors[0].color, colors[colors.length - 1].color],
      itemStyle: {
        color: new LinearGradient(0, 0, 0, 1, colors)
      }
    }
    data.push(coloredBar)
  }
  return {
    name: 'Readings',
    type: 'bar',
    stack: 'Reading',
    label: {
      show: true,
      position: 'top',
      color: '#999',
      formatter: ({dataIndex}) => sysArr[dataIndex][1]
    },
    labelLayout: {
      hideOverlap: true
    },
    data
  }
}

function placeholders(dia) {
  return {
    name: 'DIA',
    type: 'bar',
    stack: 'Reading',
    silent: true,
    itemStyle: {
      borderColor: 'transparent',
      color: 'transparent'
    },
    emphasis: {
      itemStyle: {
        borderColor: 'transparent',
        color: 'transparent'
      }
    },
    label: {
      show: true,
      position: 'insideTop'
    },
    labelLayout: {
      hideOverlap: true
    },
    data: dia
  }
}

function collapseNearValues(readings) {
  const THREE_HOURS = 1000 * 60 * 60 * 3
  const result = []
  let nextReading
  for (let i = readings.length - 1; i >= 0; i--) {
    const reading = readings[i]
    if (!nextReading || nextReading.jsDate - reading.jsDate > THREE_HOURS) {
      result.unshift(reading)
    }
    nextReading = reading
  }
  return result
}

function prepareData(rawReadings, scale, locale) {
  const readings = collapseNearValues(rawReadings)
  const sys = readings.map(valueAtTime()('sys'))
  const dia = readings.map(valueAtTime()('dia'))
  const pulse = readings.map(valueAtTime()('pulse'))

  return {
    animation: false,
    grid: {
      top: 17,
      left: 35,
      right: 12,
      bottom: 30
    },
    tooltip: {
      trigger: 'axis',
      formatter: params => {
        const [diaParam, deltaParam, pulseParam] = params
        const marker = bg => `<span style="display:inline-block;margin-right:4px;border-radius:10px;width:10px;height:10px;background-color:${bg};"></span>`
        const [dia, sys, sysColor, diaColor, time, pulse, pulseMarker] = [
          diaParam.value[1],
          diaParam.value[1] + deltaParam.value[1],
          deltaParam.value[2],
          deltaParam.value[3],
          deltaParam.value[0],
          pulseParam.value[1],
          pulseParam.marker
        ]
        const diaMarker = marker(diaColor)
        const sysMarker = marker(sysColor)
        const dateTimeStr = formatJsDateTime(new Date(time), locale)
        return `
            ${dateTimeStr}<br>
            <div style="display: flex; align-items: baseline; justify-content: space-between;">
                <span>${sysMarker} SYS</span>
                <span style="font-weight: bold">${sys}</span>
            </div>
            <div style="display: flex; align-items: baseline; justify-content: space-between;">
                <span>${diaMarker} DIA</span>
                <span style="font-weight: bold">${dia}</span>
            </div>
            <div style="display: flex; align-items: baseline; justify-content: space-between;">
                <span>${pulseMarker} PULSE</span>
                <span style="font-weight: bold">${pulse}</span>
            </div>
        `
      }
    },
    xAxis: {
      type: 'time',
      axisTick: {
        alignWithLabel: true
      },
      axisPointer: {
        type: 'shadow',
        show: true,
        label: {
          show: false
        }
      },
      axisLine: axisLine(),
      axisLabel: {
        hideOverlap: true,
        formatter: xAxisDateFormatter(locale),
        rich: {month: {fontWeight: 'bold'}}
      },
      min: getMinX(readings),
      max: getMaxX(readings),
      minInterval: oneDayMillis(),
      splitNumber: 15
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
      placeholders(dia),
      bars(sys, dia, scale),
      pulseLine(pulse, true, true, false, true)
    ]
  }
}

const BarChart = ({days, ...props}) => {
  const [start, today] = getRollingDays(days)
  return <Chart chart="bar" from={start} till={today} prepareData={prepareData} className="bar-chart" hideNoData={true} {...props}/>
}

export default BarChart