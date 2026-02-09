import {findMaxGrade, getGradeAt, getScaleColorNumber} from './scales.js'
import {ChronoUnit, LocalDate, LocalTime} from '@js-joda/core'
import {belongsToInterval, isIsoDateStr, parseLocalDate} from './dates.js'
import {isInt} from './utils.js'

let demoData = {}

const timesOfDay = ['morning', 'evening']
const morningHours = [7, 8, 9, 10]
const eveningHours = [21, 22, 23]
const highSpanProb = 0.75
const normalMin = {sys: 110, dia: 70}
const maxValue = {sys: 230, dia: 150}
const sameGradeProb = 0.4

function createSpecs() {
  const today = LocalDate.now()
  const threeDays = today.minusDays(3)
  const sixDays = today.minusDays(6)
  const fortnight = today.minusDays(14)
  const threeMonth = today.minusMonths(3)
  const prevYear = LocalDate.of(today.year() - 1, 1, 1)
  const prePrevYear = LocalDate.of(today.year() - 2, 1, 1)
  return [
    // [start,  end,                        numHigh, highSpan, hypertensionProb, numLow]
    [prePrevYear, prevYear.minusDays(1),    10,      4,        0.05,             3],
    [prevYear, threeMonth.minusDays(1),     10,      4,        0.05,             2],
    [threeMonth, fortnight.minusDays(1),    2,       3,        0.25,             1],
    [fortnight, sixDays.minusDays(1),       2,       3,        0.25,             1],
    [sixDays, threeDays.minusDays(1),       2,       1,        0.5,              0],
    [threeDays, today,                      1,       1,        0.05,             0],
  ]
}

function pickTime(timeOfDay) {
  const hour = pickItem(timeOfDay === 'morning' ? morningHours : eveningHours)
  const minutes = pickIndex(60)
  return LocalTime.of(hour, minutes)
}

export async function prepareDemoData(scale, locale, t) {
  demoData = {}
  const readings = {}
  const normalPressureGrades = getNormalPressureGrades(scale)
  const highPressureGrades = getHighPressureGrades(scale)
  const hypertensionGrades = [getFirstHypertensionGrade(scale)]
  let id = 1
  const today = LocalDate.now()
  for (const spec of createSpecs()) {
    const [start, end, numHigh, highSpan, htProb, numLow] = spec
    const numDays = start.until(end, ChronoUnit.DAYS) + 1
    const highPressureDays = pickIndices(numHigh, numDays)
    const lowPressureDays = pickIndices(numLow, numDays, highPressureDays)
    let highSpanLeft = 0

    for (let i = 0; i < numDays; i++) {
      const date = start.plusDays(i)
      const isToday = date.compareTo(today) === 0
      const abnormalPressureTimeOfDay = (highPressureDays[i] || lowPressureDays[i]) ? pickItem(timesOfDay) : undefined
      for (const timeOfDay of timesOfDay) {
        const time = pickTime(timeOfDay)
        if (isToday && time.compareTo(LocalTime.now()) > 0) {
          continue
        }
        const isHighPressure = highPressureDays[i] && abnormalPressureTimeOfDay === timeOfDay
        const isLowPressure = lowPressureDays[i] && abnormalPressureTimeOfDay === timeOfDay
        const pulse = pickFromRange(pulseRange(isHighPressure, isLowPressure))
        let grades
        if (isHighPressure) {
          grades = flip(htProb) ? hypertensionGrades : highPressureGrades
          highSpanLeft = highSpan
        }
        else {
          const highProb = highSpanLeft / highSpan * highSpanProb
          grades = flip(highProb) ? highPressureGrades : normalPressureGrades
          highSpanLeft = Math.max(highSpanLeft - 1, 0)
        }
        const grade = pickItem(grades)
        const isHigherPressureGrade = isHighPressureGrade(grade, scale)
        const gradeInclusion = getGradeInclusion()
        const sysRange = getSysRange(grade, gradeInclusion, isLowPressure, scale)
        const sys = pickFromRange(limitSysRange(sysRange))
        const dia = getDiaValue(grade, gradeInclusion, sys, scale)
        const irregularHeartbeat = flip(isHigherPressureGrade ? 0.2 : 0.02)
        const medication = flip(isHigherPressureGrade ? 0.3 : 0.001)
        const notes = flip(0.1) ? t('exampleNote') : undefined
        const reading = {id: `demo${id++}`, date, time, sys, dia, pulse, medication, irregularHeartbeat, notes}

        readings[date.year()] = [...(readings[date.year()] || []), reading]
      }
    }
  }
  const settings = {
    scale,
    locale,
    params: {
      arm: true,
      feeling: true,
      irregularHeartbeat: true,
      medication: true,
      notes: true,
      defaultFeeling: 'normal',
      defaultArm: 'right'
    }
  }
  demoData = {readings}
  return {readings, settings}
}

function pulseRange(isHighPressure, isLowPressure) {
  if (isHighPressure) {
    return [70, 100]
  }
  else if (isLowPressure) {
    return [40, 55]
  }
  return [50, 75]
}

function limitRange(range, minValue, maxValue) {
  return [Math.max(range[0], minValue), Math.min(range[1], maxValue)]
}

function limitSysRange(sysRange) {
  return limitRange(sysRange, normalMin.sys, maxValue.sys)
}

function limitDiaRange(diaRange, sys) {
  const sensible = [normalMin.dia, maxValue.dia]
  const ppNormal = [sys - 57, sys - 41]
  const ppSensible = [Math.max(sys - 65, 50), Math.max(sys - 30, 55)]
  const [minDia, maxDia] = intersectOrFirst(sensible, ppNormal)
  const result = limitRange(diaRange, minDia, maxDia)
  return intersectOrFirst(ppSensible, result)
}

function intersectOrFirst(a, b) {
  if (a[1] < b[0] || a[0] >= b[0] && a[1] <= b[1]) {
    return a
  }
  else if (b[1] < a[0]) {
    return [a[0], a[0] + 7]
  }
  else if (b[0] >= a[0] && b[1] <= a[1]) {
    return b
  }
  else if (a[0] <= b[0] && a[1] >= b[0] && a[1] <= b[1]) {
    return [b[0], a[1]]
  }
  else if (a[0] > b[0] && a[0] <= b[1]) {
    return [a[0], b[1]]
  }
  else {
    return a
  }
}

function flip(prob) {
  return Math.random() < prob
}

function pickFromRange([start, end]) {
  return start + pickIndex(end - start + 1)
}

function pickItem(arr) {
  return arr[pickIndex(arr.length)]
}

function pickIndex(len) {
  return Math.round(Math.random() * (len - 1))
}

function pickIndices(count, len, excluded = []) {
  if (count === 0) {
    return []
  }
  if (count >= len) {
    throw new Error(`Picked count ${count} should be less than length ${len}`)
  }
  const result = []
  let numPicked = 0
  while (numPicked < count) {
    const index = pickIndex(len)
    if (!result[index] && !excluded[index]) {
      result[index] = true
      numPicked++
    }
  }
  return result
}

function getDemoYears() {
  const years = Object.keys(demoData?.readings || {})
  return years.map(y => Number.parseInt(y)).toSorted((a, b) => b - a)
}

function getDemoReadingsByYear(year) {
  const rows = demoData?.readings[year] || []
  return {rows}
}

export function getDemoReadingsInInterval(from, till) {
  const rows = []
  for (let y = from.year(); y <= till.year(); y++) {
    const yearReadings = getDemoReadingsByYear(y).rows
    rows.push(...yearReadings.filter(r => belongsToInterval(r.date, from, till)))
  }
  return {rows}
}

function getDemoHeatmap(year, scale) {
  return createHeatmap(getDemoReadingsByYear(year).rows, scale)
}

export function getDemoData(key, scale) {
  if (key[0] === 'readings') {
    if (key.length === 2 && isInt(key[1])) {
      const year = key[1]
      return getDemoReadingsByYear(year)
    }
    else if (key.length === 3 && isIsoDateStr(key[1]) && isIsoDateStr(key[2])) {
      const from = LocalDate.parse(key[1])
      const till = LocalDate.parse(key[2])
      return getDemoReadingsInInterval(from, till)
    }
  }
  else if (key[0] === 'years') {
    if (key.length === 1) {
      return getDemoYears()
    }
  }
  else if (key[0] === 'heatmap') {
    if (key.length === 2 && isInt(key[1])) {
      const year = key[1]
      return getDemoHeatmap(year, scale)
    }
  }
  else {
    throw new Error(`Demo data is absent for key '${key}'`)
  }
}

export function modifyDemoData(updater, year) {
  if (!demoData.readings) {
    demoData.readings = []
  }
  demoData.readings[year] = updater(getDemoReadingsByYear(year).rows)
}

function getGradeInclusion() {
  if (flip(sameGradeProb)) {
    return 'both'
  }
  else if (flip(0.5)) {
    return 'sys'
  }
  else {
    return 'dia'
  }
}

function getLowerGrade(grade, scale) {
  return grade.index > 0 ? getGradeAt(grade.index - 1, scale) : undefined
}

function getSysRange(grade, gradeInclusion, isLowPressure, scale) {
  if (isLowPressure) {
    return [90, 100]
  }
  else {
    if (gradeInclusion === 'dia') {
      const lowerGrade = getLowerGrade(grade, scale)
      return lowerGrade ? upperHalf(lowerGrade.sysRange) : grade.sysRange
    }
    else {
      return grade.sysRange
    }
  }
}

function getDiaValue(grade, gradeInclusion, sys, scale) {
  if (gradeInclusion === 'sys') {
    const lowerGrade = getLowerGrade(grade, scale)
    const diaRange = lowerGrade ? upperHalf(lowerGrade.diaRange) : grade.diaRange
    return pickFromRange(limitDiaRange(diaRange, sys))
  }
  else {
    return pickFromRange(limitDiaRange(grade.diaRange, sys))
  }
}

function upperHalf(range) {
  const [min, max] = range
  return [Math.round((min + max) / 2), max]
}

export function getDemoReportName(t) {
  return t('demoReportName')
}

export function getDemoReportAge(t) {
  return t('demoReportAge')
}

export function findMaxScaleColorNumber(sys, dia, scale) {
  const grade = findMaxGrade(sys, dia, scale)
  if (grade) {
    return getScaleColorNumber(grade.color)
  }
  return 0
}

function createHeatmap(readings, scale) {
  const result = []
  for (const reading of readings) {
    const localDate = typeof reading.date === 'string' ? parseLocalDate(reading.date) : reading.date
    if (localDate) {
      const [month, day] = [localDate.monthValue(), localDate.dayOfMonth()]
      const days = result[month - 1] || []
      const dayValue = days[day - 1] || 0
      const value = findMaxScaleColorNumber(reading.sys, reading.dia, scale)
      if (value > dayValue) {
        days[day - 1] = value
        result[month - 1] = days
      }
    }
  }
  return result
}

function getNormalPressureGrades(scale) {
  const normalIndex = scale.targetIndex || scale.normalIndex
  return scale.grades.slice(0, normalIndex + 1)
}

function isHighPressureGrade(grade, scale) {
  const normalIndex = scale.targetIndex || scale.normalIndex
  return grade.index > normalIndex
}

function getHighPressureGrades(scale) {
  const normalIndex = scale.targetIndex || scale.normalIndex
  return scale.grades.slice(normalIndex + 1).filter(grade => !withHypertension(grade))
}

function getFirstHypertensionGrade(scale) {
  return scale.grades.find(withHypertension)
}

function withHypertension(grade) {
  return grade.title.toLowerCase().includes('hypertens')
}