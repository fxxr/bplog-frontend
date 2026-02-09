import {useTranslation} from 'react-i18next'
import {useLoginConfirmation} from '../services/auth.js'
import {StatusMessage} from '../screens/screens.js'
import {ErrorMessage, SuccessMessage} from '../components/messages.js'

export const LoginConfirmation = ({loginRequest, onClose}) => {
  const {t} = useTranslation()
  const {isPending, error} = useLoginConfirmation(loginRequest)

  if (isPending) {
    return <StatusMessage>{t('requestingLogin')}</StatusMessage>
  }
  else if (error) {
    return <ErrorMessage>{error?.message}</ErrorMessage>
  }
  else {
    return <SuccessMessage onClose={onClose}>{t('accessGrantedToAnotherDevice')}</SuccessMessage>
  }
}