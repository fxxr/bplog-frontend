import {getGradeAt, getGradeColor, getGradeTitle, getMaxGrade, getTargetMax} from '../app/scales.js'
import Chart from './Chart.js'
import {formatIsoDate} from './charts.js'
import {pSBC} from '../app/utils.js'
import {toIsoTime} from '../app/dates.js'

function createGradeAreas(minSys, minDia, maxGrade, scale, t) {
  const areas = []
  let prevSys = minSys
  let prevDia = minDia
  for (let i = 0; i <= maxGrade.index; i++) {
    const grade = getGradeAt(i, scale)
    const gradeColor = getGradeColor(grade)
    const labelColor = pSBC(-0.6, gradeColor)
    const labelProps = {name: getGradeTitle(grade, t), label: {color: labelColor}}
    const color = pSBC(0.5, gradeColor)
    const roundLast = value =>  i === maxGrade.index && value % 10 === 9 ? value + 1 : value
    const area = [
      {coord: [minDia, roundLast(grade.sysRange[1])], itemStyle: {color}, ...labelProps},
      {coord: [roundLast(grade.diaRange[1]), prevSys]}
    ]
    areas.push(area)
    if (i > 0) {
      const seArea = [
        {coord: [prevDia, prevSys], itemStyle: {color}},
        {coord: [roundLast(grade.diaRange[1]), minSys]}
      ]
      areas.push(seArea)
    }
    prevSys = grade.sysRange[1]
    prevDia = grade.diaRange[1]
  }
  return areas
}

function getMinValues(readings) {
  const minSys = Math.min(...readings.map(r => r.sys)) - 10
  const minDia = Math.min(...readings.map(r => r.dia))
  return [minSys - minSys % 10, minDia - minDia % 10]
}

function isNormal(reading, scale) {
  const [targetSys, targetDia] = getTargetMax(scale)
  return reading.sys <= targetSys && reading.dia <= targetDia
}

export function prepareScatterChart(readings, scale, locale, _isMobile, _isVerbatim, t) {
  const diaSys = readings.map(r => [
    r.dia,
    r.sys,
    isNormal(r, scale),
    formatIsoDate(r.date, locale),
    toIsoTime(r.time)
  ])

  const maxSys = Math.max(...readings.map(r => r.sys))
  const maxDia = Math.max(...readings.map(r => r.dia))
  const [minSys, minDia] = getMinValues(readings)
  const maxGrade = getMaxGrade(maxSys, maxDia, scale)
  const firstGrade = getGradeAt(0, scale)
  const initSys = Math.min(minSys, firstGrade.sys - 10)
  const initDia = Math.min(minDia, firstGrade.dia - 10)
  const gradeAreas = createGradeAreas(initSys, initDia, maxGrade, scale, t)
  return {
    animation: false,
    grid: {
      top: 37,
      left: 35,
      right: 20,
      bottom: 55
    },
    xAxis: {
      name: 'Diastolic',
      type: 'value',
      nameLocation: 'end',
      nameTextStyle: {align: 'right', verticalAlign: 'top', padding: [25, 0, 0, 0]},
      nameGap: 0,
      axisPointer: {
        show: true,
        label: {
          show: false
        }
      },
      min: initDia
    },
    yAxis: {
      name: 'Systolic',
      type: 'value',
      axisPointer: {
        show: true,
        label: {
          show: false
        }
      },
      min: initSys,
      max: maxGrade.sys || maxSys
    },
    tooltip: {
      trigger: 'item',
      formatter: ({marker, value}) => {
        if (value) {
          const [dia, sys,, date, time] = value
          return `${date}, ${time}<br/>${marker} ${sys} / ${dia}`
        }
      }
    },
    visualMap: [
      {
        show: false,
        seriesIndex: [0],
        dimension: 2,
        pieces: [
          {value: true, color: '#383E47'},
          {value: false, color: '#ac2f33'}
        ]
      }
    ],
    series: [
      {
        type: 'scatter',
        symbolSize: 6,
        data: diaSys,
        markArea: {
          silent: true,
          label: {
            show: true,
            position: 'insideTopLeft',
            color: 'black'
          },
          itemStyle: {
            color: 'rgba(220,234,255,0.3)'
          },
          data: gradeAreas
        }
      }
    ]
  }
}

const ScatterChart = ({from, till, ...props}) => (
  <Chart chart="distribution" from={from} till={till} prepareData={prepareScatterChart} {...props}/>
)

export default ScatterChart