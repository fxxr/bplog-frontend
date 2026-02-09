import {cls} from '../app/utils.js'

const Toggle = ({value, setValue, children, Icon, className, small, iconOnly, ...props}) => {
  const toggle = () => setValue(v => !v)
  const clsName = cls(`toggle`, className, {selected: value, small, iconOnly})
  return <span className={clsName} {...props} onClick={toggle}>
    <Icon/>
    {children}
  </span>
}

export default Toggle