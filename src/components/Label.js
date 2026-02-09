import {cls} from '../app/utils.js'

export const Label = ({field, primary, className, children}) => {
  const style = field ? {gridArea: `label-${field}`} : {}
  return <label className={cls({primary}, className)} style={style}>{children}</label>
}

