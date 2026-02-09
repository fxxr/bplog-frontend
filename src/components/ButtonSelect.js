import {cls, createContainer, when} from '../app/utils'
import ComboBox from './ComboBox.js'
import {useTranslation} from 'react-i18next'

export function createItems(values, labels, tooltips) {
  const create = (value, i) => tooltips?.[i] ?
    ({value, title: labels[i], tooltip: tooltips[i]}) :
    ({value, title: labels[i]})
  return values?.map(create)
}

function useRestItems(field, items, commonValue, onChange) {
  const getId = item => item.value
  const getText = item => item.title
  const value = items.find(item => item.value === commonValue) || null
  const className = cls({selected: value !== null})
  return {field, value, items, className, onChange, getId, getText}
}

const Option = ({selected, children, ...props}) => {
  return (<span
    className={cls(`option-select-option button-select-option`, {selected})}
    data-text={String(children)}
    {...props}
  >
        {children}
    </span>)
}

const Select = createContainer('button-select option-select')

const ButtonSelect = ({name, value, onChange, onChanged, items, visibleCount, className}) => {
  const {t} = useTranslation()
  const visibleItems = visibleCount ? items.slice(0, visibleCount) : items
  const restItems = visibleCount ? items.slice(visibleCount) : []
  const selCombo = value && restItems.some(item => item.value === value)
  const choosePeriodItem = () => ({value: '', title: t(selCombo ? 'resetChoice' : 'choose') + '...'})
  const comboItems = visibleCount ? [choosePeriodItem(), ...restItems] : []

  const fireOnChange = newValue => {
    onChange({target: {value: newValue}})
    onChanged?.(newValue)
  }
  const onComboChange = item => {
    fireOnChange(item ? item.value : null)
  }
  const onOptionSelect = selected => {
    fireOnChange(selected === value ? null : selected)
  }

  const combo = useRestItems(`${name}-rest`, comboItems, value, onComboChange)
  const attrs = (v, tooltip) => ({
    key: v,
    value: v,
    selected: v === value,
    onMouseDown: e => {
      e.preventDefault()
      onOptionSelect(v)
    },
    title: tooltip
  })
  return (
    <Select className={className} style={{gridArea: name}}>
      {visibleItems.map(item =>
        <Option {...attrs(item.value, item.tooltip)}>{item.title || `__${item.value}__`}</Option>
      )}
      {when(comboItems.length > 1, () =>
        <Option>
          <ComboBox field="rest-options" {...combo}/>
        </Option>
      )}
    </Select>
  )
}

export default ButtonSelect