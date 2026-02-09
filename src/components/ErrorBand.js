import React from 'react'
import {CloseButton} from './buttons'

const ErrorBand = ({children}) => {
  return <div className="error-band">
    {children}
  </div>
}

export default ErrorBand