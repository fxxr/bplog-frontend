import {cls} from '../app/utils'

const Button = ({className = '', onClick, primary, children}) => {
  return (
    <button className={cls('button', className, {primary})} onClick={onClick}>
      {children}
    </button>
  )
}

export default Button