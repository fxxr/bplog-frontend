import {forwardRef} from 'react'
import {cls} from '../app/utils'

const NumberInput = forwardRef(({primary, className, size = 3, min, max, ...props}, ref) => {
  return <input
    className={cls(`editor-number-input`, {primary}, className)}
    size={size}
    inputMode="numeric"
    pattern="[0-9]{2,3}"
    min={min}
    max={max}
    autoComplete="off"
    ref={ref}
    {...props}
  />
})

export default NumberInput