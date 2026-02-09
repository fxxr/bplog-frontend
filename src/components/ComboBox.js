import {forwardRef} from 'react'
import {cls} from '../app/utils.js'

const ComboBox = forwardRef(({
  field,
  value,
  items = [],
  onChange,
  getId = item => item.id,
  getText = item => item.title,
  style = {},
  className,
  ...props
}, ref) => {
  const id = item => getId && item ? getId(item) : item
  const key = (item, index) => getId ? getId(item) : index
  const eq = (a, b) => id(a) === id(b)
  const selectedIndex = items.findIndex(item => eq(item, value)) + 1
  return (
    <select
      className={cls(`combobox combobox-${field}`, className)}
      value={selectedIndex === 0 ? '' : getId ? getId(value) : selectedIndex}
      style={{gridArea: field, ...style}}
      onChange={e => {
        const value = e.target.value
        const getItem = v => getId ? items.find(item => getId(item) === v) : items[v - 1]
        const item = getItem(value)
        onChange(value ? item : null)
      }}
      {...props} required ref={ref}
    >
      {items.map((item, i) => {
        const keyValue = key(item, i)
        const text = getText(item)
        const tooltip = item.tooltip || text
        return <option value={keyValue} key={keyValue} title={tooltip}>{cutItem(text)}</option>
      })}
    </select>
  )
})

function cutItem(item) {
  if (item?.length > 50) {
    const commaIndex = item.indexOf(',', 50)
    if (commaIndex > 0) {
      return item.substring(0, commaIndex) + ',...' + (item.endsWith(')') ? ')' : '')
    }
  }
  return item
}

export default ComboBox