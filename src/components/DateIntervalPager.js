import DateIntervalDisplay from './DateIntervalDisplay.js'
import {CaretLeft, CaretRight} from '@phosphor-icons/react'
import {isCurrentMonth, isFortnite, isFullMonth, isFullYear} from '../app/dates.js'
import {ChronoUnit, LocalDate} from '@js-joda/core'

const Left = ({onClick}) => <CaretLeft className="pager-button" onClick={onClick}/>
const Right = ({onClick}) => <CaretRight className="pager-button" onClick={onClick}/>

function move(dir, from, till, setDateInterval) {
  if (isFullMonth(from, till)) {
    const start = from.plusMonths(dir * 1)
    const end = isCurrentMonth(start) ? LocalDate.now() : start.withDayOfMonth(start.lengthOfMonth())
    setDateInterval([start, end])
  }
  else if (isFullYear(from, till)) {
    const today = LocalDate.now()
    const start = from.plusYears(dir * 1)
    const end = start.year() === today.year() ? today : LocalDate.of(start.year(), 12, 31)
    setDateInterval([start, end])
  }
  else if (isFortnite(from, till)) {
    setDateInterval([from.plusDays(dir * 7), till.plusDays(dir * 7)])
  }
  else if (from.equals(till)) {
    const moved = from.plusDays(dir)
    setDateInterval([moved, moved])
  }
  else {
    const distance = from.until(till, ChronoUnit.DAYS)
    setDateInterval([from.plusDays(dir * distance), till.plusDays(dir * distance)])
  }
}

const DateIntervalPager = ({from, till, setDateInterval, concise}) => {
  const moveDir = dir => () => move(dir, from, till, setDateInterval)
  const moveBack = moveDir(-1)
  const moveForward = moveDir(1)
  return <div className="date-interval-pager">
    <Left onClick={moveBack}/>
    <DateIntervalDisplay from={from} till={till} concise={concise}/>
    <Right onClick={moveForward}/>
  </div>
}

export default DateIntervalPager