import {cls} from '../app/utils.js'
import {forwardRef} from 'react'

export const TextField = forwardRef(({name, value, onChange, placeholder, className, style, ...props}, ref) => {
  return <input
    type="text"
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    className={cls('text-field', `text-field-${name}`, className)}
    style={{gridArea: name, ...style}}
    ref={ref}
    {...props}
  />
})

export default TextField