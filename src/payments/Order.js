import {useField} from '../app/fields.js'
import {getItem} from '../app/storage.js'
import {useFieldValidator, validateNonEmptyText, validateTextMaxLength} from '../app/validations.js'
import {createContainer} from '../app/utils.js'
import {useTranslation} from 'react-i18next'
import {Label} from '../components/Label.js'
import TextField from '../components/TextField.js'
import '../css/subscriptions.css'
import {Section, Sections, Title} from '../components/sections.js'
import {MobileScreen} from '../screens/MobileScreen.js'

const Form = createContainer('order-form')

export function getStoredOrderFullName() {
  return getItem('orderFullName') || ''
}

export function getStoredEmail() {
  return getItem('orderEmail') || ''
}

const OrderForm = () => {
  const {t} = useTranslation()
  const nonEmptyText = validateNonEmptyText(t)
  const maxTextLength = validateTextMaxLength(100, t)
  const fullNameValidator = useFieldValidator(false, nonEmptyText, maxTextLength)
  const emailValidator = useFieldValidator(false, maxTextLength)
  const fullName = useField('fullName', getStoredOrderFullName(), fullNameValidator)
  const email = useField('email', getStoredEmail(), emailValidator)

  return <Form>
    <Label field="fullName">{t('fullName')}</Label>
    <TextField {...fullName.props}/>
    <Label field="email">{t('email')}</Label>
    <TextField  {...email.props}/>
  </Form>
}

export const OrderPanel = () => {
  if (true) {
    return <OrderScreen/>
  }
  const {t} = useTranslation()
  return <Sections>
    <Section>
      <Title>{t('howToPay')}</Title>
      <ol>
        <li>-</li>
        <li>-</li>
      </ol>
    </Section>
    <Section>
      <OrderForm/>
    </Section>

  </Sections>
}

export const OrderScreen = () => {
  return <MobileScreen noDemo>Форма заказа пока не доступна, но скоро появится...</MobileScreen>
}