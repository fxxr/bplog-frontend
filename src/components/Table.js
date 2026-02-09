import {cls, hasOwn, include, isArr, isObj, iff, createContainer, isStr, getLast} from '../app/utils.js'
import LoadedList from './LoadedList.js'
import {useTranslation} from 'react-i18next'
import {useEffect, useState} from 'react'
import {ArrowDown, ArrowUp} from '@phosphor-icons/react'
import {getItem, setItem} from '../app/storage.js'
import {LocalDate} from '@js-joda/core'
import {useDateFormatter} from '../app/dateFormat.js'

const Content = createContainer('content')

export function useSortingHeader(column, sortable, ordering, onSort) {
  const iconAttrs = {size: 14, className: 'sort-icon'}
  const dir = ordering?.orderedBy && ordering.orderedBy[0] === column ? ordering.orderedBy[1] : undefined
  const sortIcon = sortable && dir ?
    (dir === 'desc' ? <ArrowUp {...iconAttrs}/> : <ArrowDown {...iconAttrs}/>) : null
  const onClick = () => {
    const newDir = dir === 'asc' ? 'desc' : 'asc'
    const orderedBy = [column, newDir]
    ordering.setOrderedBy(orderedBy)
    const {name} = ordering
    setItem(`${name}_orderedBy`, JSON.stringify(orderedBy))
    onSort?.(column, newDir)
  }
  const sortProps = sortable ? {onClick} : {}
  return {sortIcon, sortProps}
}

const HeaderCell = ({columnName: column, colSpan = 1, rowSpan = 1, children, className, sortable, ordering, ...props}) => {
  const {sortIcon, sortProps} = useSortingHeader(column, sortable, ordering)
  return (
    <th className={className} colSpan={colSpan} rowSpan={rowSpan} {...props} {...sortProps}>
      {children}
      {sortIcon}
    </th>
  )
}

function getHeadRowColumns(headRowNum, headRowCount, columns, t) {
  if (headRowCount === 1) {
    const spanReducer = ({result, skipCols}, col) => {
      if (skipCols > 0) {
        return {result, skipCols: skipCols - 1}
      }
      else {
        const colSpan = getColSpan(col)
        const skipCols = colSpan > 0 ? colSpan - 1 : 0
        const column = include({colSpan}, {col, title: getTitle(col, getName(col), t)})
        return {result: [...result, column], skipCols}
      }
    }
    return columns.reduce(spanReducer, {result: [], skipCols: 0}).result
  }
  const headRowReducer = (acc, col) => {
    const name = getName(col)
    if (acc.skipCols > 0) {
      acc.skipCols -= 1
    }
    else if (headRowNum === 1 || name.includes('/')) {
      const cellName = name.split('/')[headRowNum - 1]
      const prev = getLast(acc.result)
      if (prev?.cellName === cellName) {
        acc.result[acc.result.length - 1] = {...prev, colSpan: (prev.colSpan ?? 1) + 1}
      }
      else {
        const rowSpan = iff(headRowNum === 1 && !name.includes('/'), () => 2)
        const colSpan = getColSpan(col)
        const skipCols = colSpan > 0 ? colSpan - 1 : 0
        const title = getTitle(col, cellName, t)
        const headCol = include({rowSpan, colSpan}, {col, cellName, title})
        acc.result.push(headCol)
        acc.skipCols = skipCols
      }
    }
    return acc
  }
  return columns.reduce(headRowReducer, {result: [], skipCols: 0}).result
}

const HeadRow = ({rowNum, columns, options, orderBy, ordering}) => {
  const {t} = useTranslation()
  const headRowCount = columns.some(col => getName(col).includes('/')) ? 2 : 1
  if (rowNum > headRowCount) {
    return null
  }
  const headRowColumns = getHeadRowColumns(rowNum, headRowCount, columns, t)
  const columnsWithOrdering = orderBy.map(el => el[0])
  return <tr>
    {headRowColumns.map(({col, title, rowSpan, colSpan}) => {
      const name = getName(col)
      const className = cls(getClassName(col), options.useNameClass ? getNameClass(col) : undefined)
      const inst = getInst(col)
      const meter = inst ? {'data-meter': inst} : undefined
      const metered = Boolean(inst)
      const sortable = columnsWithOrdering.includes(name)
      const headBottom = headRowCount === 1 || rowNum === headRowCount || rowSpan > 1
      const attrs = include(
        {rowSpan, colSpan, className: cls(className, {sortable, headBottom, metered}), ...meter},
        {columnName: name, sortable, ordering}
      )
      return (
        <HeaderCell key={name} {...attrs}>{title}</HeaderCell>
      )
    })}
  </tr>
}

const Head = props => (
  <thead>
    <HeadRow rowNum={1} {...props}/>
    <HeadRow rowNum={2} {...props}/>
  </thead>
)

function getCellValue(row, col, i, selected) {
  const value = getCell(col)(row, i, selected)
  return isObj(value) && hasOwn('value', value) ? value.value : value
}

function getRowSpan(row, col) {
  const value = getCell(col)(row)
  return isObj(value) ? value.rowSpan : undefined
}

function getCellClasses(row, col, i) {
  const value = getCell(col)(row, i)
  const cellClassName = getClassName(col)
  if (isObj(value)) {
    const {className, align, rowSpan} = value
    return {className: cls(className, cellClassName), rowSpan, align: align ?? getAlign(col)}
  }
  return include({align: getAlign(col), className: cellClassName}, {})
}

function getName(col) {
  return col[0]
}

function getCell(col) {
  return col[1]
}

function getTitle(col, name, t) {
  return col[2]?.title ?? t(name) ?? col[0]
}

function getClassName(col) {
  return col[2]?.className
}

function getInst(col) {
  return col[2]?.inst
}

function getAlign(col) {
  return col[2]?.align
}

function getColSpan(col) {
  return col[2]?.colSpan
}

function getOnClick(col) {
  return col[2]?.onClick
}

function updateAttr(attr, col) {
  return [...col.slice(0, 2), include(attr, col[2])]
}

function getNameClass(col) {
  return getName(col).split('/').join(' ')
}

function rowSpanReducer(columns) {
  return (rowSpans, row, i) => {
    columns.forEach((col, j) => {
      const rowSpan = getRowSpan(row, col)
      if (rowSpan) {
        const colRowSpans = rowSpans[j] ?? []
        colRowSpans.push([i, i + rowSpan - 1])
        rowSpans[j] = colRowSpans
      }
    })
    return rowSpans
  }
}

export function useRowSelection() {
  const [selectedRowIndex, setSelectedRowIndex] = useState()
  return {selectedRowIndex, setSelectedRowIndex}
}

export function useTableSelection() {
  const {selectedRowIndex, setSelectedRowIndex} = useRowSelection()
  const [selectedColumnIndex, setSelectedColumnIndex] = useState()
  const setSelected = (rowIndex, columnIndex) => {
    setSelectedColumnIndex(columnIndex)
    setSelectedRowIndex(rowIndex)
  }
  return {selectedRowIndex, selectedColumnIndex, setSelectedRowIndex, setSelectedColumnIndex, setSelected}
}

export function useTableOrdering() {
  const [orderedBy, setOrderedBy] = useState()
  return {orderedBy, setOrderedBy}
}

export function useInitOrdering(tableName, orderBy, ordering) {
  const {setOrderedBy} = ordering
  useEffect(() => {
    const storedOrderedBy = iff(getItem(`${tableName}_orderedBy`), orderedBy => JSON.parse(orderedBy))
    if (storedOrderedBy) {
      setOrderedBy?.(storedOrderedBy)
    }
    else {
      for (const orderByField of orderBy) {
        const [,initialValue] = orderByField
        if (initialValue) {
          setOrderedBy?.(orderByField)
          break
        }
      }
    }
  }, [])
}

function formatValue(value, _col, dateFormatter) {
  if (isObj(value)) {
    if (value instanceof LocalDate) {
      return dateFormatter.format(value)
    }
  }
  return value
}

export const Table = props => {
  const {
    name,
    className: tableClassName,
    columns,
    orderBy: ordBy = [],
    rows = [],
    selection = {},
    ordering = {},
    getKey,
    getRowClass,
    options = {}
  } = props
  const {t} = useTranslation()
  const dateFormatter = useDateFormatter()
  const orderBy = ordBy.map(c => isStr(c) ? [c] : c)
  const {selectedRowIndex, setSelectedRowIndex, selectedColumnIndex} = selection
  const rowSpans = rows.reduce(rowSpanReducer(columns), [])

  useInitOrdering(name, orderBy, ordering)

  return (
    <table className={cls('table', tableClassName)} cellPadding={0} cellSpacing={0}>
      <Head columns={columns} orderBy={orderBy} ordering={{...ordering, name}} options={options}/>
      <tbody>
      {rows.map((row, i) => {
        const selected = selectedRowIndex === i
        const attrs = iff(
          cls(row.attrs?.className, getRowClass?.(row), {selected}),
          className => ({className})
        )
        const cellClick = (row, i, j, handler) => () => {
          handler(row, i, j)
          setSelectedRowIndex(i)
        }
        return <tr key={getKey(row)} {...attrs}>
          {columns.map((col, j) => {
            const cellRowSpans = rowSpans?.[j]
            if (isArr(cellRowSpans) && cellRowSpans.some(span => i > span[0] && i <= span[1] )) {
              return null
            }
            else {
              const selected = selectedColumnIndex === j && selectedRowIndex === i
              const value = getCellValue(row, col, i, selected)
              const onClickHandler = getOnClick(col)
              const onClick = onClickHandler ? cellClick(row, i, j, onClickHandler) : undefined
              const {className: clsName, align, rowSpan} = getCellClasses(row, col, i)
              const className = cls(
                clsName,
                {selected},
                align ? `align-${align}` : undefined,
                onClick ? 'clickable' : undefined,
                options.useNameClass ? getNameClass(col) : undefined,
              )
              const attrs = include({className, rowSpan, onClick}, {})
              const formattedValue = formatValue(value, col, dateFormatter)
              return <td key={getName(col)} {...attrs}>{formattedValue}</td>
            }
          })}
        </tr>
      })}
      </tbody>
    </table>
  )
}

export const LoadedTable = ({loader, Container = Content, ...props}) => {
  const {data} = loader
  const table = () => <Table rows={data?.rows} {...props}/>
  return <LoadedList component={table} loader={loader} Container={Container}/>
}
