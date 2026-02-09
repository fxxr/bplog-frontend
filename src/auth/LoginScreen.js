import CloseIcon from '../components/CloseIcon.js'
import {useHideLogin, useLang, useStartSession} from '../app/store.js'
import {LoginRequest} from './LoginRequest.js'
import {createContainer, isInt, isStr} from '../app/utils.js'
import {useTranslation} from 'react-i18next'
import React, {createContext, Suspense, useContext, useState} from 'react'
import {useIsMobile} from '../app/hooks.js'
import LabelField from '../components/LabelField.js'
import LoginCodeInput from './LoginCodeInput.js'
import {useNavigate} from 'react-router-dom'
import {reLogin} from '../services/user.js'
import Button from '../components/Button.js'
import {ErrorMessage} from '../components/messages.js'
import {sendCaughtError} from '../app/logging.js'
import LoadingIndicator from '../components/LoadingIndicator.js'
import Or from '../components/Or.js'

const Form = createContainer('login-form')
const CloseLoginScreen = createContext()

const LoginForm = () => {
  const {t} = useTranslation()
  const lang = useLang()
  const [loginCode, setCode] = useState()
  const [error, setError] = useState()
  const isMobile = useIsMobile()
  const navigate = useNavigate()
  const closeLogin = useContext(CloseLoginScreen)

  const setLoginCode = (loginCode, method = 'input') => {
    setCode(loginCode)
    if (isStr(loginCode) && /^[0-9a-zA-Z]{24}$/.test(loginCode.trim())) {
      const lc = loginCode.trim().toLowerCase()
      navigate(`/?lc=${lc}&method=${method}`)
      window.location.reload()
    }
  }
  const loginWithQrCode = loginLink => {
    if (isStr(loginLink) && loginLink.startsWith('http') && loginLink.includes('?lc=')) {
      const lc = loginLink.substring(loginLink.indexOf('?lc='))
      navigate(`/${lc}&method=qr-code`)
      window.location.reload()
    }
  }
  const onError = err => {
    const message = err.name === 'NotFoundException' ? t('err.qrCodeNotFound') : err.message
    setError(message)
    sendCaughtError(err)
  }

  const loginRequest = () => <>
    <LabelField label={t('scanLoginQrCodeOnMobile')}>
      <LoginRequest onDone={closeLogin}/>
    </LabelField>
  </>
  const qrCodeScanner = () => {
    const QrCodeScanner = React.lazy(() => import('../components/QrCodeScanner.js'))
    return <>
      <LabelField label={t('scanLoginQrCode')}>
        <ErrorMessage error={error}/>
        <Suspense fallback={<LoadingIndicator/>}>
          <QrCodeScanner fps={10} qrbox={250} disableFlip={false}
                         onSuccess={text => loginWithQrCode(text)}
                         onError={onError} lang={lang}
          />
        </Suspense>
      </LabelField>
    </>
  }
  const loginCodeInput = () => (
    <LabelField label={t('inputLoginCode')}>
      <LoginCodeInput loginCode={loginCode} setLoginCode={setLoginCode}/>
    </LabelField>
  )

  if (isMobile) {
    return <Form>
      {qrCodeScanner()}
      <Or/>
      {loginCodeInput()}
    </Form>
  }
  else {
    return <Form>
      {loginCodeInput()}
      <Or/>
      {loginRequest()}
    </Form>
  }
}

const SavedAccount = ({userPrefix, userTitle, single}) => {
  const {t} = useTranslation()
  const navigate = useNavigate()
  const startSession = useStartSession()
  const [error, setError] = useState()
  const login = async () => {
    try {
      const sessionInfo = await reLogin(userPrefix)
      await startSession(sessionInfo)
      navigate('/')
    }
    catch (e) {
      setError(e.message)
    }
  }
  if (single) {
    return <div>
      <Button onClick={login} primary>{t('logInto')}</Button>
      <span style={{marginLeft: '0.5rem'}}>{t('savedAccount')}</span>
      <ErrorMessage error={error}/>
    </div>
  }
  else {
    const title = isInt(userTitle) ? `${t('user')} ${userTitle}` : userTitle
    return <a className="login-link" onClick={login}>{title}</a>
  }
}

const SavedAccounts = ({accounts}) => {
  const {t} = useTranslation()
  if (accounts?.length > 0) {
    if (accounts.length === 1) {
      return <SavedAccount {...accounts[0]} single/>
    }
    else {
      return <div className="saved-accounts">
        <h3>{t('savedAccounts')}</h3>
        <ul>
          {accounts.map(account => <li key={account.userId}>
            <SavedAccount {...account}/>
          </li>)}
        </ul>
      </div>
    }
  }
  return null
}


const LoginScreen = ({savedAccounts}) => {
  const hideLogin = useHideLogin()

  return <CloseLoginScreen.Provider value={hideLogin}>
    <div className="login-screen">
      <CloseIcon onClose={hideLogin}/>
      <SavedAccounts accounts={savedAccounts}/>
      <LoginForm/>
    </div>
  </CloseLoginScreen.Provider>
}

export default LoginScreen