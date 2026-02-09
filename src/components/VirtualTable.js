import {forwardRef, Fragment, useEffect, useMemo, useRef, useState} from 'react'
import {Virtualizer} from 'virtua'
import {useTranslation} from 'react-i18next'
import {cls, exclude, hasOwn, include, isArr, isFn, isStr, when} from '../app/utils.js'
import LoadedList from './LoadedList.js'
import {Tooltip} from 'react-tooltip'
import {useIsMobile} from '../app/hooks.js'

export const expandable = true

const VTContainer = ({children}) => <div className="virtual-table-container">{children}</div>

const virtualTable = (className, columns) => forwardRef(({children, style}, ref) => {
  const tableProps = {
    className: cls(className, 'virtual-table'),
    cellPadding: 0,
    cellSpacing: 0,
    style: {
      height: style?.height,
      position: 'relative',
      borderCollapse: 'collapse',
      whiteSpace: 'nowrap',
      overflowAnchor: 'none'
    }
  }
  return (
    <table {...tableProps} ref={ref}>
      <thead>
      <tr>
        {columns.map(column => {
          const [name, title] = [getName(column), getTitle(column)]
          const attrs = cellAttrs(column, true)
          return <th key={name} {...attrs}>{title}</th>
        })}
      </tr>
      </thead>
      <tbody>
        {children}
      </tbody>
    </table>
  )
})

const Row = forwardRef(({children, style, ...props}, ref) => {
  const newStyle = exclude('width', style || {})
  return <tr {...props} ref={ref} style={newStyle}>
    {children}
  </tr>
})

const CellStrut = () => <span className="strut">|</span>

function getName(col) {
  return col[0]
}

function getInst(col) {
  return col[1]
}

function getCell(col) {
  return col[2]
}

function getTitle(col) {
  return col[3]?.title ?? col[0]
}

function getAlign(col) {
  return col[3]?.align
}

function isStretch(col) {
  return Boolean(col[3]?.stretch)
}

function isExpandable(col) {
  return Boolean(col[3]?.expandable)
}

function renderExpanded({content}, cols, rows) {
  if (isStr(content)) {
    if (content.startsWith('render:')) {
      const [i, j] = content.substring('render:'.length).split(',').map(Number)
      return rows[i] ? getCell(cols[j])(rows[i]) : undefined
    }
    else {
      return content
    }
  }
  return null
}

function getTooltip(cellValue, columnIndex, rowIndex, isShortened, isExpandable, inst) {
  if (isShortened) {
    const tooltipValue = isArr(cellValue) ? cellValue[1] : undefined
    const tooltipLinkClass = tooltipValue ? 'tooltip-link plain' : undefined
    const tooltipData = tooltipValue ?
      {
        'data-tooltip-id': 'shortened-tooltip',
        'data-tooltip-content': tooltipValue
      } : {}
    return {tooltipLinkClass, tooltipData}
  }
  else if (isExpandable) {
    const html = !isStr(cellValue)
    const tooltipLinkClass = cellValue ? cls('tooltip-link flat', {html}) : undefined
    const tooltipData = cellValue ?
      include(
        {'data-tooltip-content': isStr(cellValue) ? cellValue : `render:${rowIndex},${columnIndex}`},
        {
          'data-tooltip-id': isStr(cellValue) ? 'expand-text-tooltip' : 'expand-html-tooltip',
          'data-tooltip-hidden': false,
          onMouseEnter: e => setupExpandTooltip(e.target),
        }) :
      {}
    return {tooltipLinkClass, tooltipData}
  }
  else {
    if (inst && isStr(cellValue) && cellValue.length > inst.length) {
      const tooltipLinkClass = 'tooltip-link plain'
      const tooltipData = {
          'data-tooltip-id': 'expand-text-tooltip',
          'data-tooltip-content': cellValue
      }
      return {tooltipLinkClass, tooltipData}
    }
    return {}
  }
}

function setupExpandTooltip(elem) {
  const hidden = elem.getAttribute('data-tooltip-hidden')
  if (hidden === 'false') {
    if (elem.offsetWidth === elem.scrollWidth) {
      elem.setAttribute('data-tooltip-hidden', 'true')
      elem.style.cursor = 'revert'
    }
  }
}

function getShortened(columns, firstRow) {
  return columns.map((col, j) => [j, isArr(getCell(col)?.(firstRow))]).
    filter(([,isPair]) => isPair).
    map(([j]) => getName(columns[j]))
}

function cellAttrs(column, isHeader) {
  const inst = getInst(column) ?? getTitle(column)
  const stretch = isStretch(column)
  const className = cls({stretch, centered: getAlign(column) === 'center' && !isHeader})
  return include(className ? {className} : {}, {'data-value': inst})
}

function emptyFirstRow() {
  return {id: '____-__-____-______'}
}

function select(coll, platform) {
  const c = isFn(coll) ? coll() : coll
  return isArr(c) ? c : c[platform]
}

function updateAttr(attr, col) {
  return [...col.slice(0, 3), include(attr, col[3])]
}

function setTitleInst(col) {
  return col.toSpliced(1, 1, getTitle(col))
}

const Cells = ({i, r, columns, variant, shortened}) => {
  const tds = columns.map((col, j) => {
    if (i === 0) {
      return <td key={j}><CellStrut/></td>
    }
    else {
      const cellValue = r ? getCell(col)(r, variant) : undefined
      const displayValue = isArr(cellValue) ? cellValue[0] : cellValue
      const isShortened = shortened.includes(getName(col))
      const canExpand = isExpandable(col)
      const {tooltipLinkClass, tooltipData} = getTooltip(cellValue, j, i, isShortened, canExpand, getInst(col))
      const attrs = cellAttrs(col)
      const valueClassName = cls('value', tooltipLinkClass)
      return <td key={j} {...attrs}>
        <CellStrut/>
        <span className={valueClassName} {...tooltipData}>{displayValue}</span>
      </td>
    }
  })
  return <Fragment key={r?.id ?? i}>{tds}</Fragment>
}

function debounce(fn, delay) {
  let timeoutId
  return (...args) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => {
      fn(...args)
    }, delay)
  }
}

const DEBOUNCE_DELAY = 30

function useVirtualRows(loader) {
  const {useData} = loader
  const [offset, setOffset] = useState(0)
  const {data} = useData(offset)
  const [virtualRows, setVirtualRows] = useState([emptyFirstRow()])
  useEffect(() => {
    setOffset(0)
  }, [loader.data])
  useEffect(() => {
    if (data) {
      setVirtualRows(rows => {
        const updatedRows = [...rows]
        for (let i = 0; i < data.rows.length; i++) {
          updatedRows[1 + (offset || 0) + i] = data.rows[i]
        }
        return updatedRows
      })
    }
  }, [data])

  const loadRange = debounce((start, end) => {
    let firstUndefinedRowIndex
    for (let i = start; i <= end; i++) {
      if (typeof virtualRows[i] === 'undefined') {
        firstUndefinedRowIndex = i
        break
      }
    }
    if (firstUndefinedRowIndex) {
      setOffset(firstUndefinedRowIndex - 1)
    }
  }, DEBOUNCE_DELAY)

  const onRangeChange = (start, end) => {
    if (start !== 0 && end !== 0) {
      loadRange(start, end)
    }
  }
  return {virtualRows, onRangeChange}
}

const VTable = ({className, columns: cols, variant = 0, loader, scrollToEnd}) => {
  const {t} = useTranslation()
  const platform = useIsMobile() ? 'mobile' : 'desktop'
  const {virtualRows, onRangeChange} = useVirtualRows(loader)

  const columns = useMemo(() => select(cols, platform).
    map(col => isArr(col[0]) ? col[variant] : col).
    map(col => hasOwn('title', col[3]) ? col : updateAttr({title: t(getName(col))}, col)).
    map(col => getInst(col) === '<->' ? updateAttr({stretch: true}, col) : col).
    map(col => !getInst(col) ? setTitleInst(col) : col), [cols, platform])
  const handleRef = useRef()
  const count = (loader.data?.count ?? 0) + 1
  const shortened = virtualRows.length > 1 && virtualRows[1] ? getShortened(columns, virtualRows[1]) : []
  useEffect(() => {
    if (scrollToEnd) {
      handleRef.current?.scrollTo(handleRef.current?.scrollSize)
    }
  }, [count])
  const cellRenderer = props => renderExpanded(props, columns, virtualRows)

  return <>
    {when(shortened.length > 0, () => <Tooltip id="shortened-tooltip" variant="info" opacity={1}/>)}
    <Tooltip id="expand-text-tooltip" variant="info" opacity={1}/>
    <Tooltip id="expand-html-tooltip" variant="dark" clickable openOnClick opacity={0.8} render={cellRenderer}/>
    <Virtualizer
      as={virtualTable(className, columns)}
      item={Row}
      count={count}
      onRangeChange={onRangeChange}
      ref={handleRef}
      startMargin={27}
    >
      {i => {
        return <Cells i={i} r={virtualRows[i]} columns={columns} variant={variant} shortened={shortened}/>
      }}
    </Virtualizer>
  </>
}

const VirtualTable = ({header, className, loader, scrollToEnd, columns, variant, shortened, messages}) => {
  const table = () =>
    <VTable {...({className, columns, variant, loader, scrollToEnd, shortened})}/>

  return <LoadedList header={header} component={table} Container={VTContainer} loader={loader} messages={messages}/>
}

export default VirtualTable