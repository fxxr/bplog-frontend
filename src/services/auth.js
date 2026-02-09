import {getCommonItem, getItem, removeItem, setCommonItem, setCurrentUser, setItem} from '../app/storage.js'
import {useQuery} from '@tanstack/react-query'
import {postJson} from './services.js'
import {createParamLink} from '../app/utils.js'
import {
  getCurrentSubscription,
  scheduleNextSubscriptionUpdate,
  setCurrentSubscription
} from '../subscription/subscription.js'

let _sessionToken
let _currentUserId
let _currentUserNumber
let _currentIsAdmin

export function getSessionToken() {
  return _sessionToken
}

export function getCurrentUserId() {
  return _currentUserId
}

export function getCurrentUserNumber() {
  return _currentUserNumber
}

export function setUserSession(userId, userNumber, sessionToken) {
  setUserId(userId)
  setUserNumber(userNumber)
  setSessionToken(sessionToken)
}

export function setUserId(userId) {
  _currentUserId = userId
}

export function setUserNumber(userNumber) {
  _currentUserNumber = userNumber
}

export function setSessionToken(sessToken, sessData) {
  _sessionToken = sessToken
  const sessionData = sessData ?? parseSessionPayload(sessToken)
  _currentIsAdmin = Boolean(sessionData.isAdmin)
  setCurrentSubscription(sessionData.subscription)
  scheduleNextSubscriptionUpdate(sessionData.subscription)
}

export function initSession() {
  const userId = loadUserId()
  const userNumber = loadUserNumber()
  const sessionToken = loadSessionToken()
  if (userId && sessionToken) {
    setUserSession(userId, userNumber, sessionToken)
    const subscription = getCurrentSubscription()
    return {userId, sessionToken, subscription}
  }
}

export function isLoggedIn() {
  return Boolean(_currentUserId) && Boolean(_sessionToken)
}

export function isAdmin() {
  return Boolean(_currentIsAdmin)
}

export function loadAuthInfo(userPrefix) {
  const userId = loadUserId(userPrefix)
  const userNumber = loadUserNumber(userPrefix)
  const deviceId = loadDeviceId()
  const authToken = loadAuthToken(userPrefix)
  return {userId, userNumber, deviceId, authToken}
}

export function loadUserId(userPrefix) {
  return getItem('userId', userPrefix)
}

export function loadUserNumber(userPrefix) {
  return getItem('userNumber', userPrefix)
}

export function loadDeviceId() {
  return getCommonItem('deviceId')
}

export function loadAuthToken(userPrefix) {
  return getItem('authToken', userPrefix)
}

function loadSessionToken() {
  return getItem('sessionToken')
}

export function saveSessionToken(sessionToken) {
  setItem('sessionToken', sessionToken)
}

export function removeSessionToken() {
  removeItem('sessionToken')
  removeItem('nextSubscriptionUpdate')
}

export function storeRegistrationInfo({userId, userNumber, deviceId, authToken, sessionToken, homeScreenToken}, noData) {
  setCurrentUser(userId)
  setItem('userId', userId)
  setItem('userNumber', userNumber)
  setCommonItem('deviceId', deviceId)
  setItem('authToken', authToken)
  saveSessionToken(sessionToken)
  setHomeScreenToken(homeScreenToken)
  if (noData) {
    setItem('noData', true)
  }
}

export function parseSessionPayload(sessionToken) {
  if (sessionToken) {
    const payloadSection = sessionToken.split('.')[1]
    return JSON.parse(atob(payloadSection))
  }
}

function setHomeScreenToken(homeScreenToken) {
  if (homeScreenToken) {
    setItem('homeScreenToken', homeScreenToken)
    setTimeout(() => window.location.reload(), 100)
  }
}

export function useLoginConfirmation(loginRequest) {
  const queryKey = ['login-confirmation']
  const {data, isPending, error} = useQuery({
    queryKey,
    queryFn: () => postJson('/login-confirmation', loginRequest)
  })
  return {data, isPending, error}
}

export function createLoginLink(loginCode) {
  return createParamLink('lc', loginCode)
}

export async function refreshSessionToken() {
  const userId = getCurrentUserId()
  const deviceId = loadDeviceId()
  const authToken = loadAuthToken()
  const {sessionToken} = await postJson('/login', {userId, deviceId, authToken})
  saveSessionToken(sessionToken)
  setSessionToken(sessionToken)
  return sessionToken
}