import {cls} from '../app/utils.js'

const TimeField = ({className, ...props}) => (
  <input type="time" className={cls(className, 'time-field')} {...props}/>
)

export default TimeField