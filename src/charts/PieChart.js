import Chart from './Chart.js'
import {inject} from '../app/utils.js'
import {getGradeAt, getGradeTitle, findMaxGrade, getGradeColor} from '../app/scales.js'

function distribute(scale) {
  return (acc, reading) => {
    const grade = findMaxGrade(reading.sys, reading.dia, scale)
    acc[grade.index] = (acc[grade.index] || 0) + 1
    return acc
  }
}

export function preparePieChart(readings, scale, _locale, isMobile, isVerbatim, t) {
  const distributed = readings.reduce(distribute(scale), [])
  const data = Object.entries(distributed).map(([gradeIndex, value]) => {
    const grade = getGradeAt(gradeIndex, scale)
    const color = getGradeColor(grade)
    return ({name: getGradeTitle(grade, t), value, itemStyle: {color}})
  })
  return {
    grid: {
      top: 0,
      left: 0,
      right: 0,
      bottom: 0
    },
    tooltip: {
      trigger: 'item'
    },
    label: {
      fontSize: 10,
      formatter: '{b}\n{per|{d}%}',
      ...inject(isVerbatim, {color: '#555'}),
      rich: {
        per: {
          fontSize: 10,
          fontWeight: 'lighter',
          padding: [2, 0, 0, 0]
        }
      },
    },
    animation: false,
    series: [
      {
        type: 'pie',
        radius: isMobile ? '60%' : '80%',
        data,
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }
}

const PieChart = ({from, till, ...props}) => {
  return <Chart chart="distribution" from={from} till={till} prepareData={preparePieChart} {...props}/>
}

export default PieChart