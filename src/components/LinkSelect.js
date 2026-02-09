import {cls, createInlineContainer} from '../app/utils'
import {Fragment} from 'react'

export function createItems(values, labels, tooltips) {
  const create = (value, i) => tooltips?.[i] ?
    ({value, title: labels[i], tooltip: tooltips[i]}) :
    ({value, title: labels[i]})
  return values?.map(create)
}

const Option = ({selected, disabled, children, ...props}) => {
  return (<span
    className={cls(`option-select-option link-select-option`, {selected, disabled})}
    data-text={String(children)}
    {...props}
  >
    {children}
  </span>)
}

const Select = createInlineContainer('link-select option-select')

const LinkSelect = ({name, value, onChange, onChanged, items, className, Separator, tooltip, disabled}) => {
  const fireOnChange = newValue => {
    onChange({target: {value: newValue}})
    onChanged?.(newValue)
  }
  const onOptionSelect = selected => {
    if (!disabled) {
      fireOnChange(selected === value ? null : selected)
    }
  }

  const getTooltip = (item) => {
    if (item.tooltip) {
      return item.tooltip
    }
    else if (tooltip) {
      return item.value === value ? undefined : tooltip
    }
  }

  const attrs = (v, tooltip) => {
    return ({
      key: v,
      value: v,
      selected: v === value,
      disabled,
      onMouseDown: e => {
        e.preventDefault()
        onOptionSelect(v)
      },
      title: tooltip
    })
  }
  return (
    <Select className={className} style={{gridArea: name}}>
      {items.map((item, i) => <Fragment key={`${item.value}-option`}>
          {i > 0 ? <Separator/> : null}
          <Option {...attrs(item.value, getTooltip(item))}>{item.title || `__${item.value}__`}</Option>
        </Fragment>
      )}
    </Select>
  )
}

export default LinkSelect