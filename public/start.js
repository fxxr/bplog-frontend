(function(appPrefix){
const MOBILE_BREAKPOINT = 480
const TABLET_BREAKPOINT = 1024
const API_PORT_SUFFIX = getApiPortSuffix()
const apiUrl = `${window.location.protocol}//${window.location.hostname}${API_PORT_SUFFIX}/api`
let loggingIn = false
let installingOnHomeScreen = false
const {pathname, searchParams} = getUrl()
const hs = searchParams.get('hs')
const lc = searchParams.get('lc')
const skipLandingPage = !(hs && isStandaloneIos()) &&
  (pathname.endsWith('/start') || pathname.endsWith('/login') || pathname.endsWith('/demo'))

window.addEventListener('scroll', e => e.preventDefault())

if (isHomeScreenInstall(hs)) {
  installOnHomeScreen(hs)
}
else if (lc) {
  loginByCode(lc, searchParams.get('method'))
}
else {
  document.addEventListener('DOMContentLoaded', start)
}

function isMobileDevice() {
  return window ? window.innerWidth <= MOBILE_BREAKPOINT : undefined
}

function isDesktopDevice() {
  return window ? window.innerWidth > TABLET_BREAKPOINT : undefined
}

function isStandalone() {
  return Boolean(window && window.navigator ? window.navigator.standalone : false)
}

function isIos() {
  return new RegExp('iPhone|iPad', 'i').test(window.navigator.userAgent)
}

function isStandaloneIos() {
  return isStandalone() && isIos()
}

function isNonStandaloneIos() {
  return !isStandalone() && isIos()
}

function getUrl() {
  return new URL(window.location.toString())
}

function login(loginParams, onDone) {
  const options = {
    method: "POST",
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json;charset=UTF-8'
    },
    body: JSON.stringify(loginParams)
  }
  fetch(`${apiUrl}/login`, options).then(resp => {
    if (resp.ok) {
      return resp.json()
    }
    if (resp.status === 410) {
      showError('error-link-expired')
    }
    else if (resp.status === 403) {
      showError('error-link-used')
    }
    else if (resp.status === 404) {
      showError('error-link-not-found')
    }
    else if (resp.status === 400) {
      showError('error-link-malformed')
    }
    else {
      const err = new Error(`Server returned status ${resp.status}`)
      err.status = resp.status
      throw err
    }
  }).then(respJson => {
    const {userId, userNumber, deviceId, authToken, sessionToken, homeScreenToken} = respJson
    setCurrentUser(userId)
    setItem('userId', userId)
    setItem('userNumber', userNumber)
    setItem('authToken', authToken)
    setItem('sessionToken', sessionToken)
    setCommonItem('deviceId', deviceId)
    if (homeScreenToken) {
      setItem('homeScreenToken', homeScreenToken)
    }
    const url = window.location.href.split('?')[0]
    const protoLen = `${window.location.protocol}//`.length
    const hs = homeScreenToken ? `?hs=${homeScreenToken}` : ''
    const baseUrl = url.indexOf('/', protoLen) === -1 ? url : url.substring(0, url.indexOf('/', protoLen))
    window.history.pushState(null, '', baseUrl + hs)
    window.location.reload()
  }).catch(reveal).finally(onDone)
}

function installOnHomeScreen(hs) {
  loggingIn = true
  const onDone = () => {
    loggingIn = false
    setInstallingOnHomeScreen(false)
  }
  const ua = navigator.userAgent
  login({hs, ua}, onDone)
}

function loginByCode(loginCode, loginMethod = 'link') {
  const onDone = () => {
    setLoggingIn(false)
  }
  const deviceId = getDeviceId()
  const accounts = getAccounts()
  const loginParams = {loginCode, loginMethod, deviceId}
  if (accounts) {
    loginParams.accounts = accounts
  }
  if (isNonStandaloneIos()) {
    loginParams.reqHomeScreenToken = true
    loginParams.userAgent = navigator.userAgent
  }
  login(loginParams, onDone)
}

function isRegistered() {
  if (getItem('userId') && getItem('authToken')) {
    return true
  }
  return pickCurrentUser()
}

function isLoggedIn() {
  return Boolean(getItem('sessionToken'))
}

function isHomeScreenInstall(hs) {
  return hs && isStandaloneIos() && !isRegistered()
}

function start() {
  document.body.style.position = 'fixed'
  setupLinkTargets()
  if (!isLoggedIn() && !(isHomeScreenInstall(hs) || lc || skipLandingPage)) {
    checkRefCode()
    showLandingPage()
  }
  else if (installingOnHomeScreen) {
    setInstallingOnHomeScreen(true)
  }
  else if (loggingIn) {
    setLoggingIn(true)
  }
}

function reveal() {
  if (!isRegistered()) {
    showLandingPage()
  }
}

function displayLoggingInScreen(loggingIn, loggingStorageKey, screenDivId) {
  const loggingInKey = `${appPrefix}_${loggingStorageKey}`
  if (loggingIn) {
    localStorage.setItem(loggingInKey, Date.now())
    const screenDiv = document.getElementById(screenDivId)
    if (screenDiv) {
      screenDiv.style.display = loggingIn ? 'grid' : 'none'
    }
  }
  else {
    localStorage.removeItem(loggingInKey)
  }
}

function setLoggingIn(loggingIn) {
  displayLoggingInScreen(loggingIn, 'loggingIn', 'logging-in-screen')
}

function setInstallingOnHomeScreen(loggingIn) {
  displayLoggingInScreen(loggingIn, 'installingOnHS', 'installing-on-home-screen')
}

function showLandingPage() {
  enableLandingPageImages()
  document.body.style.position = 'static'
  if (hasAccounts()) {
    const startButton = document.getElementById('start-button')
    const startLabel = document.getElementById('start-label')
    const backToAppLabel = document.getElementById('back-to-app-label')
    const agreementBlock = document.getElementById('agreement-block')
    startButton.classList.add('back-to-app')
    startLabel.style.display = 'none'
    agreementBlock.style.visibility = 'hidden'
    backToAppLabel.style.display = 'inline'
  }
  for (const id of ['landing-header', 'landing-content', 'landing-footer', 'loading-app']) {
    const el = document.getElementById(id)
    if (el) {
      el.style.display = id === 'loading-app' ? 'none' : 'flex'
    }
  }
  logVisit()
}

function showError(id) {
  const error = document.getElementById(id)
  if (error) {
    error.innerHTML += '&nbsp;&nbsp;<button onclick="location.href=\'/\'">&nbsp;OK&nbsp;</button>'
    error.style.display = 'block'
  }
}

function getDeviceId() {
  return getCommonItem('deviceId')
}

function getAccounts() {
  const keys = Object.keys(localStorage)
  const accounts = {}
  const appFullPrefix = appPrefix + '_'
  for (const key of keys) {
    if (key.length > 6 && key.startsWith(appFullPrefix)) {
      const unprefixedKey = key.substring(appFullPrefix.length)
      const userKeyEndIndex = unprefixedKey.indexOf('_')
      if (userKeyEndIndex !== -1) {
        const userKey = unprefixedKey.substring(0, userKeyEndIndex)
        const accountKey = unprefixedKey.substring(userKeyEndIndex + 1)
        const account = accounts[userKey] || {}
        account[accountKey] = keys[key]
        accounts[userKey] = account
      }
    }
  }
  const result = Object.values(accounts).filter(a => a.length === 2)
  return result.length > 0 ? result : undefined
}

function findVacantUserPrefix(userId) {
  let prefix = userId.substring(0, 2)
  const keys = Object.keys(localStorage)
  while (prefix.length <= userId.length) {
    let found = false
    for (const key of keys) {
      if (key.includes(`${appPrefix}_${prefix}_`)) {
        found = true
        break
      }
    }
    if (found) {
      if (localStorage[`${appPrefix}_${prefix}_userId`] === userId) {
        return prefix
      }
      else {
        prefix = userId.substring(0, prefix.length + 1)
      }
    }
    else {
      return prefix
    }
  }
  return userId
}

function setCurrentUser(userId) {
  setCurrentUserPrefix(findVacantUserPrefix(userId))
}

function setCurrentUserPrefix(prefix) {
  localStorage.setItem(`${appPrefix}_currentUserPrefix`, prefix)
}

function getCurrentUserPrefix() {
  return localStorage.getItem(`${appPrefix}_currentUserPrefix`)
}

function pickCurrentUser() {
  const keys = Object.keys(localStorage)
  for (const key of keys) {
    if (key.startsWith(`${appPrefix}_`) && key.endsWith('_userId')) {
      const prefix = key.substring(0, key.indexOf('_userId') + 1)
      if (typeof localStorage.getItem(`${prefix}authToken`) === 'string') {
        const userPrefix = key.substring(appPrefix.length + 1, key.indexOf('_userId'))
        setCurrentUserPrefix(userPrefix)
        return true
      }
    }
  }
  return false
}

function getUserKey(prop) {
  const currentUserPrefix = getCurrentUserPrefix()
  if (currentUserPrefix && prop) {
    return `${appPrefix}_${currentUserPrefix}_${prop}`
  }
}

function getCommonKey(prop) {
  if (prop) {
    return `${appPrefix}_${prop}`
  }
}

function setItem(prop, value) {
  localStorage.setItem(getUserKey(prop), value)
}

function getItem(prop) {
  return localStorage.getItem(getUserKey(prop))
}

function setCommonItem(prop, value) {
  localStorage.setItem(getCommonKey(prop), value)
}

function getCommonItem(prop) {
  return localStorage.getItem(getCommonKey(prop))
}

function logVisit() {
  const data = {
    ctime: new Date().toString(),
    type: 'visit',
    mobile: isMobileDevice() ? true : undefined,
    ios: isIos() ? true : undefined,
    standalone: isStandalone() ? true : undefined,
  }
  try {
    navigator.sendBeacon(`${apiUrl}/log`, JSON.stringify(data))
  }
  catch (err) {
    console.error(`Failed to log on ${apiUrl}/log: ` + err.message)
  }
}

function getRefCode(searchParams) {
  if (searchParams.has('r')) {
    const code = searchParams.get('r')
    if (/^[0-9a-z]+$/.test(code)) {
      return code
    }
  }
}

function checkRefCode() {
  const refCode = getRefCode(searchParams)
  if (refCode) {
    if (isMobileDevice()) {
      injectRefCodeIntoStartButtons(refCode)
    }
    else {
      setCommonItem('refCode', refCode)
      window.location = `${window.location.origin}${window.location.pathname}`
    }
  }
}

function injectRefCodeIntoStartButtons(refCode) {
  for (const startButtonId of ['start-button', 'start-button-at-bottom']) {
    const startButton = document.getElementById(startButtonId)
    if (startButton) {
      startButton.href = `/start?r=${refCode}`
    }
  }
}

function getApiPortSuffix() {
  const hostname = window.location.hostname
  return hostname.startsWith('192.168.') ||  hostname === '127.0.0.1' || hostname === 'localhost' ?
    ':3001' : ''
}

function setupLinkTargets() {
  const linksWithTargets = [...document.querySelectorAll('a[target]')]
  const target = isDesktopDevice() ? '_blank' : '_self'
  for (const link of linksWithTargets) {
    link.target = target
  }
}

function hasAccounts() {
  const keys = Object.keys(localStorage)
  for (const key of keys) {
    if (key.startsWith(`${appPrefix}_`) && key.endsWith('_userId')) {
      const prefix = key.substring(0, key.indexOf('_userId') + 1)
      if (typeof localStorage.getItem(`${prefix}authToken`) === 'string') {
        return true
      }
    }
  }
  return false
}

function enableLandingPageImages() {
  for (const img of document.querySelectorAll('img')) {
    const dataSrc = img.getAttribute('data-src')
    if (dataSrc) {
      img.src = dataSrc
    }
  }
  for (const source of document.querySelectorAll('picture > source, picture > img')) {
    const dataSrcset = source.getAttribute('data-srcset')
    if (dataSrcset) {
      source.srcset = dataSrcset
    }
  }
}

})('bp');