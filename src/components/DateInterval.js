import ButtonSelect, {createItems} from './ButtonSelect.js'
import React, {useEffect} from 'react'
import DateIntervalPager from './DateIntervalPager.js'
import {useTranslation} from 'react-i18next'
import {useDateField, useField} from '../app/fields.js'
import {LocalDate} from '@js-joda/core'
import {
  ALL_TIME_START, findPredefinedInterval,
  getLastMonth,
  getRollingDays,
  getRollingFortnight,
  getRollingMonth,
  getRollingQuarter,
  getRollingWeek,
  getRollingYear,
  getThisMonth,
  getThisYear,
  getToday,
  getYesterday
} from '../app/dates'
import {  formatLongMonth, formatShortYear,} from '../app/dateFormat'
import {useIsMobile} from '../app/hooks.js'
import DateIntervalInput from './DateIntervalInput.js'
import {cls, when} from '../app/utils.js'
import {useLocaleCode} from '../app/store.js'

const predefinedIntervals = ['2w', '1m', 'thisMonth', 'thisYear', '1q', '1y', 'allTime', 'custom']
const extPredefinedIntervals = ['2w', '1m', 'thisMonth', 'lastMonth', 'thisYear', '1q', '1y', 'allTime', 'custom']
const logPredefinedIntervals = ['today', 'yesterday', 'thisMonth', 'lastMonth', 'thisYear', '1w', '10d', '1m', 'allTime', 'custom']
const getIntervalLabel = (t, locale) => (interval) => {
  switch (interval) {
    case 'lastMonth': return formatLongMonth(LocalDate.now().withDayOfMonth(1).minusMonths(1).monthValue(), locale)
    case 'thisMonth': return formatLongMonth(LocalDate.now().monthValue(), locale)
    case 'thisYear': return formatShortYear(LocalDate.now().year(), locale)
    default: return t(interval)
  }
}
const getIntervalTooltip = t => interval => {
  switch (interval) {
    case '1w': return t('rollingWeek')
    case '2w': return t('rollingFortnight')
    case '10d': return t('rollingTenDays')
    case '1m': return t('rollingMonth')
    case '1q': return t('rollingQuarter')
    case '1y': return t('rollingYear')
    default: return ''
  }
}

function getIntervalDates(dateInterval) {
  switch (dateInterval) {
    case '1w': return getRollingWeek()
    case '2w': return getRollingFortnight()
    case '10d': return getRollingDays(10)
    case '1m': return getRollingMonth()
    case '1q': return getRollingQuarter()
    case '1y': return getRollingYear()
    case 'today': return getToday()
    case 'yesterday': return getYesterday()
    case 'thisMonth': return getThisMonth()
    case 'lastMonth': return getLastMonth()
    case 'thisYear': return getThisYear()
    case 'allTime': return [ALL_TIME_START, LocalDate.now()]
    default: return getRollingFortnight()
  }
}

function getPredefinedIntervals(predefinedSet) {
  switch (predefinedSet) {
    case 'normal': return predefinedIntervals
    case 'extended': return extPredefinedIntervals
    case 'log': return logPredefinedIntervals
    default: throw new Error('No predefined intervals for ' + predefinedSet)
  }
}


const DateInterval = ({dateInterval, concise = false, predefinedSet = 'normal'}) => {
  const {t} = useTranslation()
  const mobile = useIsMobile()
  const locale = useLocaleCode()
  const intervalLabel = getIntervalLabel(t, locale)
  const intervalTooltip = getIntervalTooltip(t)
  const predefIntervals = getPredefinedIntervals(predefinedSet)
  const predefinedIntervalItems = createItems(
    predefIntervals,
    predefIntervals.map(intervalLabel),
    predefIntervals.map(intervalTooltip)
  )
  const [[start, end], setDateInterval] = dateInterval
  const customFromChanged = newFrom => setDateInterval(interval => [newFrom, interval[1]])
  const customTillChanged = newTill => setDateInterval(interval => [interval[0], newTill])
  const customFrom = useDateField('from', start, customFromChanged)
  const customTill = useDateField('till', end, customTillChanged)
  const predefinedInterval = useField('predefined-intervals', '2w')
  const onIntervalChanged = (newInterval) => {
    if (newInterval === 'custom') {
      customFrom.setValue(start)
      customTill.setValue(end)
    }
    else {
      const dates = getIntervalDates(newInterval)
      setDateInterval(dates)
    }
  }

  useEffect(() => {
    const found = findPredefinedInterval([start, end])
    if (found || !found && predefinedInterval.value !== 'custom') {
      predefinedInterval.setValue(found)
    }
  }, [start, end])

  const expanded = !mobile && !concise
  const visibleCount = mobile ? 4 : (concise ? 3 : predefinedIntervalItems.length)
  const isCustom = predefinedInterval.value === 'custom'

  return <div className={cls('date-interval', {expanded, mobile})}>
    <DateIntervalPager from={start} till={end} setDateInterval={setDateInterval} concise={concise || mobile}/>
    <div className="predefined-intervals-container">
      <ButtonSelect
        {...predefinedInterval.props}
        onChanged={onIntervalChanged}
        items={predefinedIntervalItems}
        className="predefined-intervals small"
        visibleCount={visibleCount}
      />
      {when(isCustom, () => <DateIntervalInput from={customFrom} till={customTill}/>)}
    </div>
  </div>
}

export default DateInterval