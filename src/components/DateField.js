import {cls} from '../app/utils.js'

const DateField = ({className, ...props}) => (
  <input type="date" className={cls(className, 'date-field')} {...props}/>
)

export default DateField