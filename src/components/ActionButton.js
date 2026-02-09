import {cls} from '../app/utils'

const ActionButton = ({className = '', onClick, enlarged, medium, small, secondary, children, ...props}) => {
  return (
    <button className={cls('action-button', className, {enlarged, medium, small, secondary})} onClick={onClick} {...props}>
      {children}
    </button>
  )
}

export default ActionButton