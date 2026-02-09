import {cls} from '../app/utils'
import {forwardRef} from 'react'
import {exclude, extend} from '../app/utils'

const Row = forwardRef(({index, children, justUpdated, className,  ...props}, ref) => {
  const {style} = props
  const excludedWidthStyle = exclude('width', style || {})
  const newStyle = index === 0 ? extend(excludedWidthStyle, {visibility: 'hidden'}) : excludedWidthStyle
  return <tr className={cls('readings-row', className, {justUpdated})} {...props} style={newStyle} ref={ref}>
    {children}
  </tr>
})

export default Row