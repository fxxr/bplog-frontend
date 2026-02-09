import {cls} from '../app/utils.js'
import {CheckSquare, Square} from '@phosphor-icons/react'

const CheckBox = ({label, field, checked, onChange, className, style, small, disabled, ...props}) => {
  const toggle = e => {
    e.preventDefault()
    onChange({target: {value: !checked}})
  }
  const iconAttrs = {size: small ? 16 : 22}
  const gridArea = field ? {gridArea: field} : {}
  const checkboxField = field ? `checkbox-${field}` : undefined
  return (
    <label
      onMouseDown={disabled ? (() => {}) : toggle}
      className={cls(`checkbox`, checkboxField, {checked, small, disabled}, className)}
      style={{...gridArea, ...style}}
      {...props}
    >
      {checked ? <CheckSquare {...iconAttrs}/> : <Square {...iconAttrs}/>}
      {label}
    </label>
  )
}

export default CheckBox