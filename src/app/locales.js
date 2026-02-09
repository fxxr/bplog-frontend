import {availableLocales} from 'virtual:availableLocales'

const EN = {code: 'en', lang: 'en', title: 'English US', isMonthBeforeDay: true}
const EN_US = {code: 'en-US', lang: 'en', title: 'English US', isMonthBeforeDay: true}
const EN_GB = {code: 'en-GB', lang: 'en', title: 'English GB', isMonthBeforeDay: false}
const RU = {code: 'ru', lang: 'ru', title: 'Русский', isMonthBeforeDay: false}

const LOCALES = [/*EN, */EN_US, EN_GB, RU]

const locales = LOCALES.filter(l => availableLocales.includes(l.code)).reduce(mapLocale, {})
let currentLocale = getDefaultLocale(locales)

function getDefaultLocale(locales) {
  let result = locales[navigator.language]
  if (!result) {
    if (availableLocales.length === 1 && availableLocales[0] === 'ru') {
      result = RU
    }
    else {
      result = EN_GB
    }
  }
  return result
}

export function getCurrentLocale() {
  return currentLocale
}

export function getSupportedLocales() {
  return locales
}

export function getLocaleByCode(code) {
  return getSupportedLocales()[code]
}

function mapLocale(map, locale) {
  map[locale.code] = locale
  return map
}