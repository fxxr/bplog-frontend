import i18n from 'i18next'
import {initReactI18next} from 'react-i18next'
import en from '../messages/en.json'
import ru from '../messages/ru.json'
import {getCurrentLocale} from './locales.js'

export function initI18n() {
  initMessages()
}

function initMessages() {
  const messages = {en, ru}
  const resReducer = (acc, lang) => ({...acc, [lang]: {translation: messages[lang]}})
  const resources = Object.keys(messages).reduce(resReducer, {})
  i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources,
    lng: getCurrentLocale().lang, // if you're using a language detector, do not define the lng option
    fallbackLng: 'en',

    interpolation: {
      escapeValue: false // react already safes from xss => https://www.i18next.com/translation-function/interpolation#unescape
    }
  })
}

export function countString(count, countable, t) {
  const lastDigit = count % 10
  const twoLastDigits = count % 100
  let key
  if (twoLastDigits >= 11 && twoLastDigits <= 14 || lastDigit === 0 || lastDigit >= 5) {
    key = `${countable}.five`
  }
  else if (count === 1) {
    key = `${countable}.single`
  }
  else if (lastDigit === 1) {
    key = `${countable}.one`
  }
  else {
    key = `${countable}.two`
  }
  return t(key, {count})
}