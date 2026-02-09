import {createContext, forwardRef, Fragment, memo, useContext, useEffect, useLayoutEffect, useRef} from 'react'
import {ReadingEditorCell} from './ReadingEditorRow'
import {formatLongMonth, getIntlDateFormatter, getTimeFormatter, useDateFormatter} from '../app/dateFormat'
import {useLang, useLocale, useLocaleCode, useScale} from '../app/store'
import {LocalDate, LocalTime} from '@js-joda/core'
import {useTranslation} from 'react-i18next'
import {Virtualizer} from 'virtua'
import {
  currentYearDateMeasure,
  getCellDataValue,
  getFullSpanMeasuredText,
  IconPlaceholder,
  ReadingCells
} from './ReadingRow.js'
import Row from './Row.js'
import {cls, exclude, isStr, linesToFragments, textWrap} from '../app/utils.js'
import {Tooltip} from 'react-tooltip'
import {deserializeDateAndTime} from '../app/reading.js'
import {useNavigate} from 'react-router-dom'

const INST_DATE = LocalDate.of(2024, 12, 29)
const JustUpdatedContext = createContext(false)

export function useJustUpdated() {
  return useContext(JustUpdatedContext)
}

const Table = forwardRef(({children}, ref) => (
  <table ref={ref} className="readings-table full-width" cellPadding={0} cellSpacing={0}>{children}</table>
))
const HeaderRow = ({children}) => (<tr className="readings-header-row">{children}</tr>)
const HeaderCell = ({field, colSpan = 1, children, inst, clsName, isEditMode}) => {
  const {t} = useTranslation()
  const localeCode = useLocaleCode()
  const dataValue = getCellDataValue(field, inst, isEditMode, localeCode, t)
  return (
    <th className={cls(field, clsName)} colSpan={colSpan} {...dataValue}>
      {children}
    </th>
  )
}

const Head = ({dateInst, isEditMode, t}) => (
  <thead>
  <HeaderRow>
    <Date inst={dateInst} isEditMode={isEditMode}>{t('date')}</Date>
    <Time></Time>
    <HeadIcon icon="note"/>
    <Sys>SYS</Sys>
    <Slash>/</Slash>
    <Dia>DIA</Dia>
    <HeadIcon icon="pill"/>
    <Pulse>{t('pulse')}</Pulse>
  </HeaderRow>
  </thead>
)

const Date = ({children, ...props}) => <HeaderCell field="date" {...props}>{children}</HeaderCell>
const Time = ({children}) => <HeaderCell field="time">{children}</HeaderCell>
const Sys = ({children}) => <HeaderCell field="sys">{children}</HeaderCell>
const Slash = ({children}) => <HeaderCell field="slash">{children}</HeaderCell>
const Dia = ({children}) => <HeaderCell field="dia">{children}</HeaderCell>
const Pulse = ({children}) => <HeaderCell field="pulse"><span className="pulse-label">{children}</span></HeaderCell>
const HeadIcon = ({icon}) => <HeaderCell field={icon} clsName={`icon notes`}><IconPlaceholder/></HeaderCell>

const MonthBand = forwardRef((props, ref) => {
  return (
    <tr className="readings-month-row" ref={ref}>
      <MonthBandCells {...props}/>
    </tr>
  )
})

const MonthBandCells = ({month, year, colspan, dateInst, isCurrentYear, isEditMode}) => {
  const {t} = useTranslation()
  const localeCode = useLocaleCode()
  const label = formatLongMonth(month, localeCode)
  const measureText = getFullSpanMeasuredText(dateInst, isCurrentYear, isEditMode, localeCode, t)
  return (
      <td colSpan={colspan} data-value={measureText} className="readings-month-cell">
        {label}{year && `, ${year}`}
      </td>
  )
}

const FreeLimitBanner = ({colspan, dateInst, isCurrentYear, isEditMode}) => {
  const {t} = useTranslation()
  const localeCode = useLocaleCode()
  const navigate = useNavigate()
  const measureText = getFullSpanMeasuredText(dateInst, isCurrentYear, isEditMode, localeCode, t)
  return (
      <td colSpan={colspan} data-value={measureText} className="readings-free-limit">
        <span className="free-limit-message">
          {linesToFragments(textWrap(t('freeLimit'), 36))}
        </span>
        <div className="free-limit-removal">
          <button className="button free-limit-removal-button" onClick={() => navigate('/premium')}>
            {t('removeFreeLimit')}
          </button>
        </div>
      </td>
  )
}

const ReadingRowInner = memo((
  {reading, i, scale, save, isEditing, edit, editMode, onEditDone,
    shouldScroll, error, dateFormatter, dateInst,
    isMonthFirst, isCurrentYear, locale, timeFormatter
  }) => {
    if (isEditing) {
      return <ReadingEditorCell
        key={reading.id}
        reading={reading}
        colSpan={8}
        save={save}
        onEditDone={onEditDone}
        scale={scale}
        shouldScroll={shouldScroll}
        error={error}
      />
    }
    else {
      return (
        <JustUpdatedContext.Provider value={Boolean(reading.justUpdated)}>
          <ReadingCells
            key={reading.id * (reading.justUpdated ? 10 : 1)}
            reading={reading}
            scale={scale}
            even={i % 2 === 1}
            edit={edit}
            editMode={editMode}
            isCurrentYear={isCurrentYear}
            isMonthFirst={isMonthFirst}
            dateFormatter={dateFormatter}
            dateInst={dateInst}
            locale={locale}
            timeFormatter={timeFormatter}
          />
        </JustUpdatedContext.Provider>
      )
    }
  }
)

const SeriesList = ({collapsed, series, edit}) => {
  const {t} = useTranslation()
  const dateFormatter = useDateFormatter()
  const dateInst = dateFormatter.format(INST_DATE)
  const scale = useScale()
  const locale = useLocale()
  const isMonthFirst = locale?.isMonthBeforeDay ?? false

  return <>
    <h3>{t(edit ? 'selectReadingFromSeries' : 'measurementSeries')}</h3>
    <table className="readings-table series-table" cellPadding={0} cellSpacing={0}>
    <Head dateInst={dateInst} t={t}/>
    <tbody>
    {series.map((r, i) => {
      return <Row key={r.id}>
        <ReadingRowInner
          reading={r}
          scale={scale}
          i={i}
          dateFormatter={dateFormatter}
          dateInst={dateInst}
          edit={() => edit(collapsed, r)}
          locale={locale}
          timeFormatter={getTimeFormatter(locale?.code)}
          isMonthFirst={isMonthFirst}
        />
      </Row>
    })}
    </tbody>
  </table></>
}

function renderSeries(edit) {
  return ({content}) => {
    if (isStr(content)) {
      const reading = JSON.parse(content)
      if (reading?.series) {
        const collapsed = deserializeDateAndTime(exclude('series', reading))
        const series = reading.series.map(deserializeDateAndTime)
        return <SeriesList collapsed={collapsed} series={series} edit={edit}/>
      }
    }
    return null
  }
}

export const ReadingList = ({rows: readings, save, adding, editRowId, editId, edit, onEditDone, scrollPos, error}) => {
  const {t} = useTranslation()
  const topRef = useRef()
  const bottomRef = useRef()
  const tableRef = useRef()
  const monthRefs = Array(12).fill(({})).map(_m => useRef())
  useLayoutEffect(() => {
    if (scrollPos === 'end') {
      bottomRef.current?.scrollIntoView({behavior: 'instant'})
    }
  }, [scrollPos, adding])
  useEffect(() => {
    if (scrollPos !== 'end') {
      const scrollRef = monthRefs[scrollPos - 1]
      scrollRef?.current?.scrollIntoView({behavior: 'instant', block: 'start'})
    }
  }, [scrollPos, adding])
  const currentYear = LocalDate.now().year()
  const scale = useScale()
  const dateFormatter = useDateFormatter()
  const locale = useLocale()
  const localeCode = locale?.code
  const timeFormatter = getTimeFormatter(localeCode)
  const dateInst = dateFormatter.format(INST_DATE)

  return <>
    <div ref={topRef}/>
    <Tooltips/>
    <Tooltip id="series-edit-tooltip" variant="light" openOnClick clickable opacity={1} render={renderSeries(edit)}/>
    <Table ref={tableRef}>
      <Head dateInst={dateInst} t={t}/>
      <tbody>
      {readings.reduce((acc, r, i) => {
        const [month, year] = [r.date.monthValue(), r.date.year()]
        const isEditing = editRowId === r.id
        const reading = isEditing && r.series ? r.series.find(s => s.id === editId) : r
        if (month !== acc.prevMonthYear[0] || year !== acc.prevMonthYear[1]) {
          const displayYear = year === currentYear ? undefined : year
          const monthRef = monthRefs[month - 1]
          acc.rows.push(
            <MonthBand month={month} year={displayYear} colspan={8} key={`${month}${year}`} dateInst={dateInst} ref={monthRef}/>
          )
        }
        const row = <Row key={r.id} justUpdated={r.justUpdated}>
          <ReadingRowInner
            reading={reading}
            scale={scale}
            i={i}
            save={save}
            isEditing={isEditing}
            edit={edit}
            onEditDone={onEditDone}
            shouldScroll={i >= readings.length - 7}
            error={error}
            dateFormatter={dateFormatter}
            timeFormatter={timeFormatter}
            dateInst={dateInst}
          />
        </Row>
        acc.rows.push(row)
        acc.prevMonthYear = [month, year]
        return acc
      }, {prevMonthYear: [0, 0], rows: []}).rows}
      </tbody>
    </Table>
    <div ref={bottomRef}/>
  </>
}

const vTable = (dateInst, isCurrentYear, isEditMode) => forwardRef(({children, style}, ref) => {
  return <VTable style={style} dateInst={dateInst} isEditMode={isEditMode} isCurrentYear={isCurrentYear} ref={ref}>{children}</VTable>
})

const VTable = forwardRef(({children, style, dateInst: fullDateInst, isEditMode, isCurrentYear}, ref) => {
  const {t} = useTranslation()
  const lang = useLang()

  const dateInst = isCurrentYear ? currentYearDateMeasure(lang, t) : fullDateInst
  return (
    <table
      className={cls('readings-table virtual-table', {currentYear: isCurrentYear})}
      cellPadding={0}
      cellSpacing={0}
      style={{
        height: style?.height,
        position: "relative",
        borderCollapse: "collapse",
        whiteSpace: "nowrap",
        overflowAnchor: 'none'
      }}
      ref={ref}
    >
      <thead>
      <HeaderRow>
        <Date inst={dateInst} colSpan={isCurrentYear ? 4 : 1}
              isEditMode={isEditMode && isCurrentYear}>{t('date')}</Date>
        <Time>|</Time>
        <HeadIcon icon="note"/>
        <Sys>SYS</Sys>
        <Slash>/</Slash>
        <Dia>DIA</Dia>
        <HeadIcon icon="pill"/>
        <Pulse>
          {t('pulse')}
        </Pulse>
      </HeaderRow>
      </thead>
      <tbody>
      {children}
      </tbody>
    </table>
  )
}
)

function haveSameMonth(date1, date2) {
  if (date1 && date2) {
    return date1.year() === date2.year() && date1.monthValue() === date2.monthValue()
  }
  return false
}

const underHeaderRow = {id: 1, date: LocalDate.now(), time: LocalTime.now(), sys: 120, dia: 80, pulse: 160}

function insertMonthBands(readings) {
  const monthIndices = []
  const rows = readings.reduce((acc, r) => {
    if (acc.length === 0 && readings.length > 0) {
      acc.push(underHeaderRow)
    }
    if (acc.length === 0 || !haveSameMonth(r.date, acc[acc.length - 1]?.date)) {
      const [year, month] = [r.date.year(), r.date.monthValue()]
      monthIndices[month] = acc.length
      acc.push([year, month])
    }
    acc.push(r)
    return acc
  }, [])
  return {rows, monthIndices}
}

const Tooltips = () => <>
  <Tooltip id="series-tooltip" variant="light" opacity={1} render={renderSeries()}/>
  <Tooltip id="note-tooltip" variant="info"/>
  <Tooltip id="medication-tooltip" variant="info"/>
  <Tooltip id="heartbeat-tooltip" variant="info"/>
</>

export const VReadingList = ({fadingRows = [], rows: readings = [], save, editRowId, editId, edit, onEditDone, editMode, scrollPos, error}) => {
  const topRef = useRef()
  const bottomRef = useRef()
  const handleRef = useRef()
  const today = LocalDate.now()
  const currentYear = today.year()
  const scale = useScale()
  const shortYear = editMode === 'enabled'
  const instDateFormatter = useDateFormatter()
  const fullDateFormatter = useDateFormatter(shortYear)
  const dateInst = instDateFormatter.format(INST_DATE)
  const locale = useLocale()
  const localeCode = locale?.code
  const dateFormatter = getIntlDateFormatter(localeCode)
  const timeFormatter = getTimeFormatter(localeCode)
  const isCurrentYear = !readings || readings.length === 0 || today.year() === readings[readings.length - 1].date.year()
  const isMonthFirst = locale?.isMonthBeforeDay ?? false

  const {rows, monthIndices} = insertMonthBands(readings)

  const contHeight = handleRef.current?.viewportSize ?? 0

  useEffect(() => {
    if (scrollPos !== 'end') {
      const index = monthIndices[scrollPos]
      if (index) {
        handleRef.current?.scrollToIndex(index - 1)
      }
    }
  }, [scrollPos])

  useEffect(() => {
    if (scrollPos === 'end') {
      handleRef.current?.scrollTo(handleRef.current?.scrollSize)
    }
  }, [scrollPos, rows.length, contHeight])

  const fading = fadingRows.length > 0 ? 4 : 0
  const count = rows.length + fading
  const isEditMode = editMode === 'enabled'

  return <>
    <div ref={topRef}/>
    <Tooltips/>
    <Tooltip id="series-edit-tooltip" variant="light" openOnClick clickable opacity={1} render={renderSeries(edit)}/>
    <Virtualizer
      as={vTable(dateInst, isCurrentYear, isEditMode)}
      item={Row}
      count={count}
      ref={handleRef}
    >
      {i => {
        if (fading > 0) {
          if (i === 1) {
            return <FreeLimitBanner colspan={8} dateInst={dateInst} isCurrentYear={isCurrentYear} isEditMode={isEditMode}/>
          }
          else if (i > 1 && i <= fading) {
            return <></>
          }
        }

        const r = rows[i === 0 ? 0 : i - fading]
        if (Array.isArray(r)) {
          const [year, month] = r
          const displayYear = year === currentYear ? undefined : year
          return (
            <MonthBandCells
              month={month}
              year={displayYear}
              colspan={8}
              key={`${month}${year}`}
              isCurrentYear={isCurrentYear}
              isEditMode={isEditMode}
              dateInst={dateInst}
            />
          )
        }
        const isEditing = editRowId === r.id
        const reading = isEditing && r.series ? r.series.find(s => s.id === editId) : r
        return (
          <ReadingRowInner
            key={r.id}
            reading={reading}
            scale={scale}
            i={i}
            save={save}
            isEditing={isEditing}
            edit={edit}
            editMode={editMode}
            onEditDone={onEditDone}
            shouldScroll={i >= rows.length - 7}
            error={error}
            isCurrentYear={isCurrentYear}
            isMonthFirst={isMonthFirst}
            locale={locale}
            dateFormatter={isCurrentYear ? dateFormatter : fullDateFormatter}
            timeFormatter={timeFormatter}
            dateInst={dateInst}
          />
        )
      }}
    </Virtualizer>

    <div ref={bottomRef}/>
  </>
}