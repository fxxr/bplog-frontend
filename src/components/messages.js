import {CloseButton} from './buttons'
import {getCurrentUserId} from '../services/auth.js'
import Button from './Button.js'
import {cls, hasOwn} from '../app/utils.js'

export const ErrorMessage = ({onClose, children, ...props}) => {
  const hasErrorProp = hasOwn('error', props)
  if (hasErrorProp && props.error || !hasErrorProp) {
    const uid = getCurrentUserId()
    return (
      <div className="error-message" {...props}>
        {onClose ? <CloseButton onClick={onClose} title="Close" size={24}/> : null}
        {props.error ?? children} {uid ? <span className="error-uid">{`(uid: ${uid})`}</span> : null}
      </div>
    )
  }
  return null
}

const Message = ({onClose, buttonLabel = 'OK', children, className, ...props}) => {
  return <div className={cls('message', className)} {...props}>
    <span>{children}</span>
    {onClose && <Button onClick={onClose} size={24}>{buttonLabel}</Button>}
  </div>
}

export const SuccessMessage = props => <Message className="message-success" {...props}/>

export const InfoMessage = props => <Message className="message-info" {...props}/>