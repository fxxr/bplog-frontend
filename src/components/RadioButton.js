import {cls} from '../app/utils.js'

const RadioButton = ({children, field, checked, onChecked, className, style, small,...props}) => {
  const toggle = e => {
    e.preventDefault()
    onChecked(!checked)
  }
  const radioField = field ? `radio-${field}` : undefined
  return (
    <label
      onMouseDown={toggle}
      className={cls(`radio`, radioField, {checked, small}, className)}
      style={style}
      {...props}
    >
      <input type="radio" name={`radio-${field}`} checked={checked} onChange={toggle}/>
      <span>{children}</span>
    </label>
  )
}

export default RadioButton