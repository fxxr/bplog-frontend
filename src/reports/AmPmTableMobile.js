import {LoadedTable} from '../components/Table.js'
import {useReadingsData} from '../app/readings.js'
import {useLocale, useLocaleCode, useScale} from '../app/store.js'
import {findGrade} from '../app/scales.js'
import {prepareAmPmRows} from './reports.js'
import {Fragment} from 'react'
import {useTranslation} from 'react-i18next'
import {cls, iff, when} from '../app/utils.js'
import {Tooltip} from 'react-tooltip'
import {HeartbeatIcon, NoteIcon, PillIcon} from '../readings/ReadingRow.js'
import {getIntlDateFormatter} from '../app/dateFormat.js'
import {LocalDate} from '@js-joda/core'
import {currentYearDate, prevYearDate} from './AmPmTable.js'

function prepareAmPmLoader(loader, start, end) {
  if (!loader?.data?.rows) {
    return loader
  }
  const rows = prepareAmPmRows(loader.data.rows, start, end)
  return {...loader, data: {...loader.data, rows}}
}


function highlighted(value, field, scale) {
  if (field === 'pulse') {
    if (value > 100) {
      return {value: <span>{value}</span>, className: 'hl'}
    }
  }
  else {
    const grade = findGrade(field, value, scale)
    if (grade && grade.color !== 'low' && grade.color !== 'normal') {
      return {value: <span>{value}</span>, className: 'hl'}
    }
  }
  return <span>{value}</span>
}

function renderIcons(r, t) {
  return <>
    {when(r.medication, () => <PillIcon medication={r.medication} t={t}/>)}
    {when(r.irregularHeartbeat, () => <HeartbeatIcon irregularHeartbeat={r.irregularHeartbeat} t={t}/>)}
    {when(r.notes, () => <NoteIcon notes={r.notes} id={r.id}/>)}
  </>
}

const attrsWithClass = className => (attrs = {}) => ({...attrs, className: cls(className, attrs.className)})
const am = attrsWithClass('am')
const pm = attrsWithClass('pm')

const columns = (scale, isCurrentYear, dateFormatter, t) => [
  ...(isCurrentYear ? currentYearDate(dateFormatter, t) : prevYearDate()),
  ['amSys', r => highlighted(r.amSys, 'sys', scale), am({colSpan: 4, title: t('am')})],
  ['amSlash', r => iff(r.amSys, () => '/'), am()],
  ['amDia', r => highlighted(r.amDia, 'dia', scale), am()],
  ['amPulse', r => highlighted(r.amPulse, 'pulse', scale), am()],
  ['pmSys', r => highlighted(r.pmSys, 'sys', scale), pm({colSpan: 4, title: t('pm')})],
  ['pmSlash', r => iff(r.pmSys, () => '/'), pm()],
  ['pmDia', r => highlighted(r.pmDia, 'dia', scale), pm()],
  ['pmPulse', r => highlighted(r.pmPulse, 'pulse', scale), pm()],
  ['notes', r => renderIcons(r, t)]
]

const renderNotes = ({content}) => (
  <div style={{display: 'flex', flexDirection: 'column', rowGap: '2px'}}>
    {content?.split('\n').map((line, i) => (<span key={i}>{line}</span>))}
  </div>
)

export const AmPmTableMobile = ({from, till}) => {
  const {t} = useTranslation()
  const scale = useScale()
  const locale = useLocaleCode()
  const dateFormatter = getIntlDateFormatter(locale)
  const isCurrentYear = LocalDate.now().year() === from.year()
  const loader = useReadingsData(from, till.plusDays(1), 'report-ampm')
  return <>
    <Tooltip id="medication-tooltip" variant="info"/>
    <Tooltip id="heartbeat-tooltip" variant="info"/>
    <Tooltip id="note-tooltip" variant="info" render={renderNotes}/>
    <LoadedTable
      name="am-pm"
      className="am-pm-table"
      columns={columns(scale, isCurrentYear, dateFormatter, t)}
      loader={prepareAmPmLoader(loader, from, till)}
      getKey={r => r.date}
      options={{useNameClass: true}}
      Container={Fragment}
    />
  </>
}