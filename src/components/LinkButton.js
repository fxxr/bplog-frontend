import {cls} from '../app/utils'

const LinkButton = ({className, onClick, children}) => {
  return (
    <span className={cls('link-button', className)} onClick={onClick}>
      {children}
    </span>
  )
}

export default LinkButton