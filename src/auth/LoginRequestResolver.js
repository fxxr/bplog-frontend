import React, {Suspense, useState} from 'react'
import {hasOwn, isStr} from '../app/utils.js'
import {LoginConfirmation} from './LoginConfirmation.js'
import {ErrorMessage} from '../components/messages.js'
import {useTranslation} from 'react-i18next'
import LoadingIndicator from '../components/LoadingIndicator.js'
import {useLang} from '../app/store.js'
import LabelField from '../components/LabelField.js'
import {MobileScreen} from '../screens/MobileScreen.js'
import {sendCaughtError} from '../app/logging.js'

function extractLoginRequest(text) {
  if (text?.startsWith('{') && text.endsWith('}')) {
    const obj = JSON.parse(text)
    if (hasOwn('loginRequestToken', obj)) {
      return obj
    }
  }
}

export const LoginRequestResolver = () => {
  const {t} = useTranslation()
  const lang = useLang()
  const [loginRequest, setLoginRequest] = useState()
  const [error, setError] = useState()
  const onSuccess = text => {
    const obj = extractLoginRequest(text)
    if (obj) {
      setLoginRequest(obj)
    }
    else {
      setError(t('err.wrongLoginRequestQrCode'))
    }
  }
  const onError = err => {
    if (isStr(err) && !err.includes('QR code parse error')) {
      sendCaughtError(err)
    }
  }
  const reset = () => setLoginRequest(null)

  if (loginRequest) {
    return <LoginConfirmation loginRequest={loginRequest} onClose={reset}/>
  }
  else {
    const QrCodeScanner = React.lazy(() => import('../components/QrCodeScanner.js'))
    return <>
      <LabelField className="confirm-login-by-scan" label={t('confirmLoginByScan')}>
        <ErrorMessage error={error}/>
        <Suspense fallback={<LoadingIndicator/>}>
          <QrCodeScanner fps={10} qrbox={250} disableFlip={false} onSuccess={onSuccess} onError={onError} lang={lang}/>
        </Suspense>
      </LabelField>
    </>
  }
}

export const LoginConfirmationScreen = () => {
  return <MobileScreen className="login-confirmation-screen" noDemo noCloseButton>
    <LoginRequestResolver/>
  </MobileScreen>
}