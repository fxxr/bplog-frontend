import {isEmpty, merge} from './utils.js'
import {localTimeComparator} from './dates.js'
import {LocalDate, LocalDateTime} from '@js-joda/core'
import {useState} from 'react'
import {useHistoricalInputData} from './store.js'

export function getNextDateTime(date, time, {times}) {
  if (isEmpty(times)) {
    return
  }
  const orderedTimes = Object.values(times).toSorted(localTimeComparator())
  const timeOnThisDate = orderedTimes.find(t => t.compareTo(time) > 0)
  const nextDate = timeOnThisDate ? date : date.plusDays(1)
  const nextTime = timeOnThisDate || orderedTimes[0]
  if (nextDate.compareTo(LocalDate.now()) < 0) {
    return LocalDateTime.of(nextDate, nextTime)
  }
}

export function useHistoricalInput() {
  const data = useHistoricalInputData()
  const {nextDateTime} = data
  const [times, setTimes] = useState(data.times || {})
  const changeTime = (timeOfDay, time) => setTimes(times => merge({[timeOfDay]: time}, times))
  const isEnabled = !isEmpty(times)
  return merge({nextDateTime}, {times, changeTime, isEnabled})
}