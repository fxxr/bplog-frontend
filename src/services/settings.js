import {getJson, putJson} from './services'
import {getLocaleByCode} from '../app/locales.js'
import {exclude, include} from '../app/utils.js'

export async function getSettings() {
  const settings = await getJson('/settings')
  const locale = getLocaleByCode(settings.locale)
  return include({locale}, exclude('locale', settings))
}

export async function updateSettings(updatedSettings) {
  const settings = include({locale: updatedSettings.locale?.code}, updatedSettings)
  await putJson('/settings', settings)
}