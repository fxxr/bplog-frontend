import TextField from './TextField.js'
import {cls} from '../app/utils.js'
import {forwardRef} from 'react'
import {useIsMobile} from '../app/hooks.js'

const TextButtonField = forwardRef(({name, value, onChange, buttonLabel, buttonIcon, onButtonClick, placeholder, className, style, ...props}, ref) => {
  const isMobile = useIsMobile()
  const Icon = buttonIcon
  const iconSize = isMobile ? 20 : 16
  return <span className={cls('text-button-field', className)} style={style}>
    <TextField name={name} value={value} onChange={onChange} placeholder={placeholder} ref={ref} {...props} />
    <button type="button" onClick={onButtonClick}>{isMobile || !buttonLabel ? <Icon size={iconSize}/> : buttonLabel}</button>
  </span>
})

export default TextButtonField