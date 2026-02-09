import {isNonStandaloneIos, when} from '../app/utils.js'
import QRCode from 'react-qr-code'
import {StatusMessage} from '../screens/screens.js'
import {ErrorMessage} from '../components/messages.js'
import {useState} from 'react'
import {setUserSession, storeRegistrationInfo} from '../services/auth.js'
import {useTranslation} from 'react-i18next'
import {useServerEventSourcing} from '../app/sse.js'
import {useNavigate} from 'react-router-dom'

const LoginRequestQrCode = ({loginRequest}) => {
  const value = JSON.stringify(loginRequest)
  return <div className="login-request-qrcode">
    <QRCode value={value}/>
  </div>
}


export const LoginRequest = ({onDone}) => {
  const {t} = useTranslation()
  const [loginRequest, setLoginRequest] = useState()
  const [error, setError] = useState()
  const navigate = useNavigate()
  const hs = isNonStandaloneIos() ? '?hs=true&ua=' + navigator.userAgent : ''

  const eventHandler = ({on, end}) => {
    on('loginRequest', setLoginRequest)
    on('regData', async regData => {
      storeRegistrationInfo(regData, false)
      setUserSession(regData.userId, regData.userNumber, regData.sessionToken)
      onDone()
      end()
      navigate(`/${hs}`)
      window.location.reload()
    })
    on('error', () => {
      setError(t('err.failedRequestLoginToken'))
    })
    on('shutdown', () => {
      onDone()
      end()
    })
  }
  useServerEventSourcing(`/login-request${hs}`, eventHandler)

  const err = () => <ErrorMessage>{error}</ErrorMessage>
  const requesting = () => <StatusMessage>{t('requestingLogin')}</StatusMessage>
  const form = () => <div className="login-request-form">
    <LoginRequestQrCode loginRequest={loginRequest}/>
  </div>

  return <>
    {when(error, err)}
    {when(loginRequest, form)}
    {when(!error && !loginRequest, requesting)}
  </>
}