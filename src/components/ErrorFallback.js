import {ErrorMessage} from './messages.js'

const ErrorFallback = ({error}) => {
  return <ErrorMessage style={{color: 'darkred'}}>{error?.message}</ErrorMessage>
}

export default ErrorFallback