import {formatShortMonth} from '../app/dateFormat'
import {useLocaleCode, useShowMainMenuIndicator} from '../app/store'
import {getScaleColor} from '../app/scales.js'
import {cls, createContainer, createInlineContainer, nonEmpty, when} from '../app/utils'
import {ErrorMessage} from './messages.js'
import {LocalDate} from '@js-joda/core'
import {ChartBar, PencilSimpleLine} from '@phosphor-icons/react'
import Toggle from './Toggle.js'
import {useTranslation} from 'react-i18next'
import {YearSelect} from './YearSelect.js'
import {DiaryAmPm} from '../app/icons.js'
import {useNavigate} from 'react-router-dom'

const NavBlock = createContainer('nav-block')
const MonthBlock = createContainer('month-block')
const YearBar = createContainer('nav-bar year-bar')
const MonthBar = createContainer('nav-bar month-bar')
const HeatmapBar = createContainer('nav-bar')

const MonthLink = createInlineContainer('nav-link month-link')

const heatmapBase = '#ccc'

const MonthHeatmap = ({year, month, heatmap}) => {
  const height = 4
  const style = {width: '1.9rem', height: `${height}px`}
  const rects = []
  const emptyArr = len => new Array(len).fill(0)
  const expand = arr => arr.length < 28 ? [...arr, ...emptyArr(30 - arr.length)] : arr
  const expHeatmap = heatmap && expand(heatmap)
  const now = LocalDate.now()
  const isFirst = month === 1
  const isLast = month === 12 || now.monthValue() === month && now.year() === year
  if (heatmap) {
    const segments = expHeatmap.reduce(segmentReducer, [])
    let i = 0
    let x = 0
    for (const segment of segments) {
      const width = segment[0]
      const color = getScaleColor(segment[1])
      rects.push(...genHeatmapRect(x, width, height, color, i, isFirst, isLast, month))
      i++
      x += width
    }
  }
  else {
    rects.push(...genHeatmapRect(0, 30, height, undefined, 10000, isFirst, isLast, month))
  }
  const width = expHeatmap?.length || 30
  return (
    <svg viewBox={`0 0 ${width} ${height}`} key={month} style={style}>
      {rects}
    </svg>
  )
}


function segmentReducer(acc, value) {
  const v = value || 0
  if (acc.length === 0) {
    return [[1, v]]
  }
  else {
    const prev = acc[acc.length - 1]
    const prevValue = prev[1]
    if (prevValue === v) {
      acc[acc.length - 1] = [prev[0] + 1, prevValue]
    }
    else {
      acc.push([1, v])
    }
    return acc
  }
}

function genHeatmapRect(x, width, height, color, i, isFirst, isLast) {
  if (color) {
    return [<rect x={x} y={0} width={width} height={height} fill={color} key={i}/>]
  }
  else {
    const vertBorders = [
      <line x1={x} y1={0} x2={x + width} y2={0} stroke={heatmapBase} key={i + 100000}/>,
      <line x1={x} y1={height} x2={x + width} y2={height} stroke={heatmapBase} key={i + 200000}/>
    ]
    if (isFirst && x === 0) {
      return [
        <line x1={x} y1={0} x2={x} y2={height} stroke={heatmapBase} key="first"/>,
        ...vertBorders
      ]
    }
    else if (isLast && x + width === 30) {
      return [
        <line x1={x + width} y1={0} x2={x + width} y2={height} stroke={heatmapBase} key="last"/>,
        ...vertBorders
      ]
    }
    else {
      return vertBorders
    }
  }
}

function getMonthLabel(month, locale) {
  return formatShortMonth(month, locale, true)
}

function getYearMonths(year) {
  const today = new Date()
  const currentYear = today.getFullYear()
  const lastMonth = year === currentYear ? today.getMonth() + 1 : 12
  return new Array(lastMonth).fill(0).map((_, i) => i + 1)
}

const EditToggle = ({editing}) => {
  const {t} = useTranslation()
  const {editMode, setEditMode} = editing
  const className = cls('edit-toggle')
  return <Toggle value={editMode} setValue={setEditMode} Icon={PencilSimpleLine} className={className}>
    {t('edit')}
  </Toggle>
}

const BarChartToggle = ({chartMode}) => {
  const {showBarChart, setShowBarChart} = chartMode
  const className = cls('bar-chart-toggle')
  return <Toggle value={showBarChart} setValue={setShowBarChart} Icon={ChartBar} small iconOnly className={className}/>
}

const AmPmLink = () => {
  const navigate = useNavigate()
  const goToAmPm = () => navigate('/am-pm')
  return <span className="toggle small icon-only" onClick={goToAmPm}><DiaryAmPm/></span>
}

const Nav = ({selectedYear, selectedMonth, years, heatmap, select, loadError, displayMode, editMode = {}, chartMode={}}) => {
  const locale = useLocaleCode()
  const selectYear = year => select({year})
  const selMonth = (month) => () => select({month, year: selectedYear})
  const months = getYearMonths(selectedYear)
  const isEmpty = (month) => !(heatmap && Boolean(heatmap[month - 1]) || month === selectedMonth)
  const editToggle = () => <EditToggle editing={editMode}/>
  const barChartToggle = () => <BarChartToggle chartMode={chartMode}/>
  const addGap = useShowMainMenuIndicator()

  return (<>
    {when(loadError, () => <ErrorMessage>{loadError?.message}</ErrorMessage>)}
    {years && !loadError ? (
      <NavBlock className={cls(displayMode, {addGap})}>
        <YearBar>
          <YearSelect years={years} selectedYear={selectedYear} selectYear={selectYear}/>
          {when(nonEmpty(editMode), editToggle)}
          {when(nonEmpty(chartMode), barChartToggle)}
        </YearBar>
        <MonthBlock>
        <MonthBar>
          {months.map(month => (
            <MonthLink onClick={selMonth(month)} className={month === selectedMonth ? 'selected' : ''} disabled={isEmpty(month)} key={month}>
              {getMonthLabel(month, locale)}
            </MonthLink>
          ))}
        </MonthBar>
        <HeatmapBar>
          {months.map(month => (
            <MonthHeatmap
              month={month}
              year={selectedYear}
              heatmap={heatmap && heatmap[month - 1]}
              key={month}
            />)
          )}
        </HeatmapBar>
        </MonthBlock>
      </NavBlock>
    ) :
    null}
  </>)
}

export default Nav