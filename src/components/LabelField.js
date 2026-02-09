import {cls} from '../app/utils.js'
import {Info} from './Info.js'

const LabelField = ({label, info, className, children}) => {
  return <div className={cls('label-field', className)}>
    <label>{label} <Info info={info}/></label>
    {children}
  </div>
}

export default LabelField