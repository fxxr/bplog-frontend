import {isWeekend} from '../app/dates'
import {cls, iff, when} from '../app/utils.js'
import {useJustUpdated} from './ReadingList.js'
import {DotsThreeVertical, Heartbeat, Note, PencilSimple, Pill} from '@phosphor-icons/react'
import {useTranslation} from 'react-i18next'
import {getHighlighting} from '../app/readings.js'
import {useLocaleCode} from '../app/store.js'
import {getTimeFormatter} from '../app/dateFormat.js'
import {LocalTime} from '@js-joda/core'

const colMeasurements = {
  day: '30',
  month: '_',
  weekday: '_',
  time: '_',
  dmSep: '_',
  sys: '239',
  slash: '/',
  dia: '122',
  pulse: '_'
}

function getColMeasurement(col, localeCode, t) {
  if (col === 'time') {
    return getTimeMeasurement(localeCode)
  }
  if (colMeasurements[col]) {
    return colMeasurements[col] === '_' ? t(`colMeasurements.${col}`) : colMeasurements[col]
  }
}

function getTimeMeasurement(localeCode) {
  const timeFormatter = getTimeFormatter(localeCode ?? 'en')
  const inst = timeFormatter.format(LocalTime.of(9, 20))
  return inst.includes(' ') ? timeFormatter.format(LocalTime.of(0, 20)) : inst
}

const prevYearsColMeasures = (locale, t) => ['time', 'sys', 'dia', 'slash', 'pulse'].map(col => getColMeasurement(col, locale, t))
export const currentYearDateMeasure = (locale, t) => ['day', 'dmSep', 'month', 'weekday'].map(col => getColMeasurement(col, locale, t)).join('')

export function getFullSpanMeasuredText(dateInst, isCurrentYear, isEditMode, locale, t) {
  const allMeasurements = ['day', 'dmSep', 'month', 'time', 'sys', 'dia', 'slash', 'pulse'].map(col => getColMeasurement(col, locale, t))
  const measurements = isCurrentYear ?
    (isEditMode ? ['I', ...allMeasurements] : allMeasurements) :
    [dateInst, ...prevYearsColMeasures(locale, t)]
  return measurements.join('')
}

export function getCellDataValue(field, inst, isEditMode, localeCode, t) {
  const editPrefix = isEditMode && (field === 'day' || field === 'date') ? 'M' : ''
  const prefix = (p, value) => value && p ? p + value : value
  const instValue = prefix(editPrefix, field === 'date' ? inst : getColMeasurement(field, localeCode, t))
  return instValue ? {'data-value': instValue} : {}
}

const Cell = ({field, children, className, inst, isEditMode}) => {
  const {t} = useTranslation()
  const localeCode = useLocaleCode()
  const dataValue = getCellDataValue(field, inst, isEditMode, localeCode, t)
  const justUpdated = useJustUpdated()
  const clsName = cls(field, className, {justUpdated})
  return <td className={clsName} {...dataValue}>
    {children}
  </td>
}

const IconCell = ({field, children}) => {
  return <Cell field={field} className="icon">{children}</Cell>
}

const Value = ({bg, children}) => {
  const style = bg ? {backgroundColor: bg} : {}
  return <span className="val" style={style}>{children}</span>
}

const Date = props => <Cell field="date" {...props}/>
const Day = props => <Cell field="day" {...props}/>
const DateMonthSeparator = props => <Cell field="dmSep" {...props}/>
const Month = props => <Cell field="month" {...props}/>
const Weekday = props => <Cell field="weekday" {...props}/>
const Time = props => <Cell field="time" {...props}/>
const Sys = props => <Cell field="sys" {...props}/>
const Dia = props => <Cell field="dia" {...props}/>
const Slash = props => <Cell field="slash" {...props}/>
const Pulse = props => <Cell field="pulse" {...props}/>


const ICON_SIZE = 13

export const IconPlaceholder = () => (
  <span className={`icon-placeholder icon`} style={{width: `${ICON_SIZE}px`, height: '1px'}}/>
)

const SeriesIcon = ({reading}) => {
  const attrs = {
    'data-tooltip-id': 'series-tooltip',
    'data-tooltip-content': JSON.stringify(reading),
  }
  return <DotsThreeVertical size={ICON_SIZE} className="icon series-icon" {...attrs}/>
}
const ParamIcon = ({Icon, tooltipId, className, color, value}) => {
  const attrs = value ? {
    'data-tooltip-id': tooltipId,
    'data-tooltip-content': value
  } : {}
  return !!value ? <>
    <Icon size={ICON_SIZE} className={cls('icon', className)} color={color} {...attrs}/>
  </> : <IconPlaceholder iconClass={className}/>
}

export const NoteIcon = ({notes}) => (
  <ParamIcon
    Icon={Note}
    tooltipId={`note-tooltip`}
    className="note-icon"
    color="var(--orange4)"
    value={notes}
  />
)

export const HeartbeatIcon = ({irregularHeartbeat, t}) => (
  <ParamIcon
    Icon={Heartbeat}
    tooltipId={`heartbeat-tooltip`}
    className="heartbeat-icon"
    color="var(--red2)"
    value={irregularHeartbeat ? t('irregularHeartbeat') : ''}
  />
)

export const PillIcon = ({medication, t}) => (
  <ParamIcon
    Icon={Pill}
    tooltipId={`medication-tooltip`}
    className="pill-icon"
    color="var(--blue3)"
    value={medication ? t('medication') : ''}
  />
)

function getEditLinkAttrs(reading, edit) {
  return reading.series ?
    {
      'data-tooltip-id': 'series-edit-tooltip',
      'data-tooltip-content': JSON.stringify(reading),
    } :
    {
      onClick: () => edit(reading)
    }
}

const EditIcon = ({reading, edit}) => {
  return <PencilSimple size={14} {...getEditLinkAttrs(reading, edit)}/>
}

const ReadingEditLink = ({reading, edit, children}) => {
  return (
    <span className="readings-edit-link" {...getEditLinkAttrs(reading, edit)}>
      {children}
    </span>
  )
}

const DateCells = ({reading, dateFormatter, dateInst, isCurrentYear, edit, editMode, isMonthFirst}) => {
  const {date, jsDate} = reading
  const isEditing = editMode === 'enabled'
  if (isCurrentYear) {
    const sep = dateFormatter.dayMonthSeparator === ' ' ? '|' : dateFormatter.dayMonthSeparator
    const sepClass = dateFormatter.dayMonthSeparator === ' ' ? 'space' : undefined
    const maybeEdit = value => editMode !== 'disabled' ?
      <ReadingEditLink reading={reading} edit={edit}>{value}</ReadingEditLink> :
      <>{value}</>
    const repeated = reading.repeatedDate ? 'repeated' : undefined
    const reversed = isMonthFirst
    const day = () => (
      <Day className={cls(repeated, {reversed})} isEditMode={isEditing && !isMonthFirst}>
        {isEditing && !isMonthFirst ? <EditIcon reading={reading} edit={edit}/> : null}
        {maybeEdit(date.dayOfMonth())}
      </Day>
    )
    const month = () => (
      <Month className={cls(repeated, {reversed})} isEditMode={isEditing && isMonthFirst}>
        {isEditing && isMonthFirst ? <EditIcon reading={reading} edit={edit}/> : null}
        {maybeEdit(dateFormatter.month(jsDate))}
      </Month>
    )
    return <>
      {iff(isMonthFirst, month, day)}
      <DateMonthSeparator className={cls(sepClass, repeated)}>{sep}</DateMonthSeparator>
      {iff(isMonthFirst, day, month)}
      <Weekday className={cls({weekend: isWeekend(date), repeated})}>{maybeEdit(dateFormatter.weekday(jsDate))}</Weekday>
    </>
  }
  else {
    const formattedDate = dateFormatter.format(date)
    return <Date inst={dateInst}>
      {when(isEditing, () => <EditIcon reading={reading} edit={edit}/>)}
      {editMode !== 'disabled' ?
        <ReadingEditLink reading={reading} edit={edit}>{formattedDate}</ReadingEditLink> :
        <span>{formattedDate}</span>
      }
    </Date>
  }
}

export const ReadingCells = ({reading, scale, edit, dateFormatter, dateInst, isCurrentYear, editMode = 'default', timeFormatter, isMonthFirst}) => {
  const {t} = useTranslation()
  const {time, sys, dia, pulse, irregularHeartbeat, medication, notes} = reading
  const formattedTime = timeFormatter.format(time)
  const highlighting = getHighlighting(sys, dia, pulse, scale)
  const dateCellsAttrs = {reading, dateFormatter, dateInst, isCurrentYear, edit, editMode, isMonthFirst}

  return <>
    <DateCells {...dateCellsAttrs}/>
    <Time>
      {editMode !== 'disabled' ?
        <ReadingEditLink reading={reading} edit={edit}>{formattedTime}</ReadingEditLink> :
        <span>{formattedTime}</span>
      }
    </Time>
    <IconCell field="notes">
      {reading?.series && !notes ?
        <SeriesIcon reading={reading}/> :
        <NoteIcon notes={notes} id={reading.id}/>
      }
    </IconCell>
    <Sys><Value bg={highlighting.sys}>{sys}</Value></Sys>
    <Slash>/</Slash>
    <Dia>
      <Value bg={highlighting.dia}>{dia}</Value>
    </Dia>
    <IconCell field="pill">
      <PillIcon medication={medication} t={t}/>
    </IconCell>
    <Pulse>
      <Value bg={highlighting.pulse}>{pulse}</Value>
      <HeartbeatIcon irregularHeartbeat={irregularHeartbeat} t={t}/>
    </Pulse>
  </>
}