import {createContainer, when} from '../app/utils.js'
import {useTranslation} from 'react-i18next'
import LabelField from '../components/LabelField.js'
import {Loaded} from '../components/Loaded.js'
import {useState} from 'react'
import {useServerEventSourcing} from '../app/sse.js'
import {InfoMessage, SuccessMessage} from '../components/messages.js'
import {createLoginLink} from '../services/auth.js'
import CopyValueField from '../components/CopyValueField.js'
import QRCode from 'react-qr-code'

const ACTIVE = 'active'
const USED = 'used'
const EXPIRED = 'expired'

const Form = createContainer('login-provider provider-form')

const LoginLink = ({loginCode}) => {
  const link = createLoginLink(loginCode)
  return <CopyValueField value={link} className="login-link"/>
}

const LoginCode = ({loginCode}) => {
  const code = loginCode?.toUpperCase()
  return <CopyValueField value={code} className="login-code"/>
}

const LoginQrCode = ({loginCode}) => {
  return <div className="login-qr-code qr-code">
    <QRCode value={createLoginLink(loginCode)}/>
  </div>
}

const ProviderForm = ({status, setStatus}) => {
  const {t} = useTranslation()
  const [loginCode, setLoginCode] = useState()
  const [error, setError] = useState()
  const isPending = !loginCode && !error

  const eventHandler = ({on, end}) => {
    on('loginCode', data => setLoginCode(data.loginCode))
    on('loginCodeUsed', () => {
      setLoginCode('')
      end()
      setStatus(USED)
    })
    on('loginCodeExpired', () => {
      setLoginCode('')
      end()
      setStatus(EXPIRED)
    })
    on('error', () => setError(t('err.failedGetLoginCode')))
  }
  useServerEventSourcing('/login-code', eventHandler, true)

  const form = () => <Form>
    <LabelField label={t('loginCode')}><LoginCode loginCode={loginCode}/></LabelField>
    <LabelField label={t('loginLink')}><LoginLink loginCode={loginCode}/></LabelField>
    <LabelField label={t('loginQrCode')}><LoginQrCode loginCode={loginCode}/></LabelField>
  </Form>
  const providerForm = () =>
    <Loaded component={form} isPending={isPending} error={error} loadingMessageKey="generatingCode"/>
  return <>
    {when(status === ACTIVE, providerForm)}
  </>
}

const LoginProvider = ({onClose}) => {
  const {t} = useTranslation()
  const [status, setStatus] = useState(ACTIVE)

  const activate = () => setStatus(ACTIVE)
  const formProps = {status, setStatus, onClose}
  const providerForm = () => <ProviderForm {...formProps}/>
  const loginCodeUsedMessage = () =>
    <SuccessMessage buttonLabel={t('generateOneMore')} onClose={activate}>
      {t('loginCodeUsed')}
    </SuccessMessage>
  const loginCodeExpiredMessage = () =>
    <InfoMessage buttonLabel={t('generateNewOnes')} onClose={activate}>
      {t('loginCodeExpired')}
    </InfoMessage>

  return <>
    <h2>{t('loginProvider')}</h2>
    {when(status === ACTIVE, providerForm)}
    {when(status === USED, loginCodeUsedMessage)}
    {when(status === EXPIRED, loginCodeExpiredMessage)}
  </>
}

export default LoginProvider