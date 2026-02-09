import {getJson} from '../services/services.js'

const SCALE_COLORS = {
  'low': '#66C5E3',
  'normal': '#83E399',
  'elevated': '#FDD768',
  'high': '#FFB166',
  'higher': '#FE8081',
  'highest': '#F76E9C'
}
const colorMap = new Map(Object.keys(SCALE_COLORS).map((c, i) => [c, i + 1]))
const numColorMap = new Map(Object.values(SCALE_COLORS).map((c, i) => [i + 1, c]))

export function getScaleColor(number) {
  return numColorMap.get(number)
}

export function getScaleColorNumber(color) {
  return colorMap.has(color) ? colorMap.get(color) : 0
}

export function findScaleColor(field, value, scale) {
  const grade = findGrade(field, value, scale)
  if (grade && grade.color !== 'low' && grade.color !== 'normal') {
    return SCALE_COLORS[grade.color]
  }
}

export function getGradeColor(colorNameOrGrade) {
  const colorName = typeof colorNameOrGrade === 'string' ? colorNameOrGrade : colorNameOrGrade.color
  return SCALE_COLORS[colorName]
}

export function getNormalGrade(scale) {
  return getGradeAt(scale.normalIndex, scale)
}

export function getUpperGrade(scale) {
  return getGradeAt(scale.grades.length - 1, scale)
}

export function findMaxGrade(sys, dia, scale) {
  const sysGrade = findGrade('sys', sys, scale)
  const diaGrade = findGrade('dia', dia, scale)
  return sysGrade.index > diaGrade.index ? sysGrade : diaGrade
}

export function findGrade(field, value, scale) {
  for (const grade of scale.grades) {
    const range = field === 'sys' ? grade.sysRange : grade.diaRange
    if (value >= range[0] && value <= range[1]) {
      return grade
    }
  }
}

export function getTargetMax(scale) {
  const normal = scale.grades[scale.targetIndex || scale.normalIndex]
  return [normal.sys, normal.dia]
}

export function getGradeAt(index, scale) {
  return {
    index,
    ...scale.grades[index]
  }
}

export function getMaxGrade(sys, dia, scale) {
  const sysGrade = findGrade('sys', sys, scale)
  const diaGrade = findGrade('dia', dia, scale)
  return sysGrade.index > diaGrade.index ? sysGrade : diaGrade
}

export function findMiddleGrade(dia, scale) {
  return findGrade('sys', dia + 5, scale)
}

export function getGradeTitle(grade, t) {
  return t(`grade.${grade.title}`)
}

export async function loadDefaultScale() {
  return await getJson('/scales/default')
}