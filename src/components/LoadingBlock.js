import {ErrorMessage} from './messages.js'

const LoadingBlock = ({loadingMessage = 'Loading data...', isLoading, isError, error}) => (<>
  {isLoading && loadingMessage ? loadingMessage : null}
  {isError ? <ErrorMessage>{error?.message}</ErrorMessage> : null}
</>)

export default LoadingBlock