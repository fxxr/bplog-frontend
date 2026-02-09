import {createId} from '@paralleldrive/cuid2'
import {postJson} from './services'
import {loadAuthInfo, removeSessionToken, saveSessionToken, setUserSession, storeRegistrationInfo} from './auth.js'
import {isNonStandaloneIos} from '../app/utils.js'
import {setCommonItem, setCurrentUserPrefix} from '../app/storage.js'
import {LocalDateTime} from '@js-joda/core'

export async function register(referralCode) {
  const userId = genUserId()
  const deviceId = genDeviceId()
  const userAgent = navigator.userAgent
  const userLocale = navigator.language
  const userTime = LocalDateTime.now()
  const reqHomeScreenToken = isNonStandaloneIos()
  const regData = {userId, deviceId, userAgent, userLocale, reqHomeScreenToken, referralCode, userTime}
  const regResult = await postJson('/registration', regData)
  const {authToken, sessionToken, userNumber, homeScreenToken} = regResult
  storeRegistrationInfo({userId, userNumber, deviceId, authToken, sessionToken, homeScreenToken}, true)
  setUserSession(userId, userNumber, sessionToken)
  return {...regResult, userId, deviceId}
}

export async function reLogin(userPrefix) {
  const {userId, userNumber, deviceId: storedDeviceId, authToken} = loadAuthInfo(userPrefix)
  const deviceId = storedDeviceId ?? genDeviceId()
  const {sessionToken} = await postJson('/login', {userId, deviceId, authToken})
  setCurrentUserPrefix(userPrefix)
  saveSessionToken(sessionToken)
  setUserSession(userId, userNumber, sessionToken)
  if (!storedDeviceId) {
    setCommonItem('deviceId', deviceId)
  }
  return {userId, sessionToken}
}

export async function logout() {
  removeSessionToken()
  setUserSession(undefined, undefined, undefined, undefined)
}

function genUserId() {
  return createId()
}

function genDeviceId() {
  return createId()
}