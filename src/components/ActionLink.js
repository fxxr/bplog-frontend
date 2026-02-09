import {cls} from '../app/utils.js'

export const ActionLink = ({onClick, className, secondary, children}) => {
  return (
    <a className={cls('action-link', className, {secondary})} onClick={onClick}>{children}</a>
  )
}