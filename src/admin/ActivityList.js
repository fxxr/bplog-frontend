import {useActivities} from '../services/admin.js'
import {useTranslation} from 'react-i18next'
import VirtualTable from '../components/VirtualTable.js'
import {journalColumns} from './journals.js'
import {LocalDate, LocalTime} from '@js-joda/core'
import {findPredefinedInterval, parseLocalDate, toIsoTime} from '../app/dates.js'
import {formatDateInterval, useDateFormatter} from '../app/dateFormat.js'
import {useLocaleCode} from '../app/store.js'
import {isStr} from '../app/utils.js'
import {PencilCircle, PlusCircle, XCircle} from '@phosphor-icons/react'


function getConsumer(r, t) {
  let consumer = ''
  if (r.consumer === 'readings') {
    consumer = t(r.consumer)
  }
  else if (r.consumer === 'diary-ampm') {
    consumer = t('diaryAmPm')
  }
  else if (r.consumer === 'export-preview') {
    consumer = t('exportPreview')
  }
  else if (r.consumer?.startsWith('chart-')) {
    const chart = r.consumer.substring('chart-'.length)
    consumer = t(`chart.${chart}`)
  }
  else if (r.consumer?.startsWith('report-')) {
    const reportType = r.consumer.substring('report-'.length)
    consumer = t(`exportTo${reportType.toUpperCase()}`)
  }
  return consumer
}

function getDateInterval(r, t, locale, dateFormatter) {
  let dateInterval = ''
  if (r.dates) {
    if (r.dates.year) {
      dateInterval = t('forYear', {year: r.dates.year})
    }
    else if (r.dates.from && r.dates.to) {
      const from = parseLocalDate(r.dates.from)
      const to = parseLocalDate(r.dates.to)
      const todayValue = parseLocalDate(r.date.substring(0, 10))
      if (from && to && todayValue) {
        const predefinedInterval = findPredefinedInterval([from, to], todayValue)
        if (predefinedInterval) {
          dateInterval = t('forInterval', {interval: t(predefinedInterval)})
        }
        else {
          const interval = formatDateInterval(from, to, locale, t, dateFormatter)?.text
          dateInterval = t('forInterval', {interval})
        }
      }
      else {
        dateInterval = `${r.dates.from} - ${r.dates.to}`
      }
    }
  }
  return dateInterval
}

function getDisplayType(r, t) {
  if (isStr(r.type)) {
    switch (r.type) {
      case 'create': return t('reading.added')
      case 'upd': return t('reading.updated')
      case 'del': return t('reading.removed')
      default: return t(r.type)
    }
  }
  return ''
}

const typeKeys = ['view', 'reading.added', 'reading.updated', 'reading.removed']

function maxLenStr(strings) {
  return strings.reduce((maxStr, str) => str.length > maxStr.length ? str : maxStr, '')
}

function getChange(r, dateFormatter) {
  if (r.type === 'del') {
    return ''
  }
  else {
    const formattedDate = dateFormatter.format(LocalDate.parse(r.reading.date))
    const isoTime = toIsoTime(LocalTime.parse(r.reading.time))
    const date = `${formattedDate} ${isoTime}`
    const readings = `${r.reading.sys}/${r.reading.dia} ${r.reading.pulse}`
    return `${date} ${readings}`
  }
}

function getViewDescription(r, t, locale, dateFormatter) {
  const consumer = getConsumer(r, t)
  const dateInterval = getDateInterval(r, t, locale, dateFormatter)
  return [consumer, dateInterval].join(' ')
}

function getDescription(r, t, locale, dateFormatter) {
  if (r.type === 'view') {
    return getViewDescription(r, t, locale, dateFormatter)
  }
  else {
    return getChange(r, dateFormatter)
  }
}

function getMobileDescription(r, t, locale, dateFormatter) {
  if (r.type === 'view') {
    return getViewDescription(r, t, locale, dateFormatter)
  }
  else {
    return <>{getIcon(r.type)}{getChange(r, dateFormatter)}</>
  }
}

const Icon = ({children}) => <span className={'icon'}>{children}</span>

function getIcon(activityType) {
  switch (activityType) {
    case 'create': return <Icon><PlusCircle size={16}/></Icon>
    case 'upd': return <Icon><PencilCircle size={16}/></Icon>
    case 'del': return <Icon><XCircle size={16}/></Icon>
    default: return null
  }
}


const columns = (t, locale, dateFormatter) => ({
  mobile: [
    ...journalColumns.mobile,
    ['description', '<->', r => getMobileDescription(r, t, locale, dateFormatter)]
  ],
  desktop: [
    ...journalColumns.desktop,
    ['type', maxLenStr(typeKeys.map(t)), r => getDisplayType(r, t)],
    ['description', '<->', r => getDescription(r, t, locale, dateFormatter)]
  ],
})


const ActivityList = ({dateInterval}) => {
  const {t} = useTranslation()
  const locale = useLocaleCode()
  const dateFormatter = useDateFormatter(true)
  const loader = useActivities(dateInterval)
  const singleDay = dateInterval[0].equals(dateInterval[1])
  const variant = singleDay ? 0 : 1
  const scrollToEnd = singleDay && dateInterval[0].equals(LocalDate.now())
  const tableProps = {
    className: 'activity-table log-table',
    variant,
    columns: columns(t, locale, dateFormatter),
    scrollToEnd
  }
  return <>
    <VirtualTable {...tableProps} loader={loader}/>
  </>
}

export default ActivityList