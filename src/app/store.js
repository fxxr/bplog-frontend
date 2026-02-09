import {createContext, useContext, useEffect, useReducer, useState} from 'react'

import {getCurrentLocale} from './locales'
import {getCurrentYearMonth} from './dates'
import {getSettings, updateSettings} from '../services/settings.js'
import {exclude, falseToUndefined, nullToUndefined, patch} from './utils.js'
import {useTranslation} from 'react-i18next'
import {deleteAccountItems, getItem, removeItem, setItem} from './storage.js'
import {sendCaughtError} from './logging.js'
import {useNavigate, useSearchParams} from 'react-router-dom'
import {isLoggedIn} from '../services/auth.js'
import {isPremium} from '../subscription/subscription.js'

const SET_SETTING = 'SET_SETTING'
const SET_SETTINGS = 'SET_SETTINGS'
const SET_DEMO_SETTING = 'SET_DEMO_SETTING'
const SET_DEMO_SETTINGS = 'SET_DEMO_SETTINGS'
const SET_ADDING = 'SET_ADDING'
const ENTER_DEMO_MODE = 'ENTER_DEMO_MODE'
const EXIT_DEMO_MODE = 'EXIT_DEMO_MODE'
const SET_APP_STATE = 'SET_APP_STATE'
const SET_DISPLAY_MENU = 'SET_DISPLAY_MENU'
const SET_CHART_SECTION = 'SET_CHART_SECTION'
const SET_ADMIN_SECTION = 'SET_ADMIN_SECTION'
const SET_SELECTED_YEAR_MONTH = 'SET_SELECTED_YEAR_MONTH'
const DISPLAY_LOGIN = 'DISPLAY_LOGIN'
const DISPLAY_DEMO_START = 'DISPLAY_DEMO_START'
const HIDE_DEMO_START = 'HIDE_DEMO_START'
const HIDE_LOGIN = 'HIDE_LOGIN'
const REGISTER_USER = 'REGISTER_USER'
const SESSION_STARTED = 'SESSION_STARTED'
const LOG_IN = 'LOG_IN'
const SETTINGS_LOADED = 'SETTINGS_LOADED'
const LANDING = 'LANDING'
const ERROR = 'ERROR'
const ERROR_ACTION = 'ERROR_ACTION'
const SCHEDULE_HISTORICAL_INPUT = 'SCHEDULE_HISTORICAL_INPUT'
const RESET_HISTORICAL_INPUT = 'RESET_HISTORICAL_INPUT'
const PRINT = 'PRINT'
const STOP_PRINTING = 'STOP_PRINTING'
const HISTORICAL_INPUT_DELAY = 100
const SET_NO_DATA = 'SET_NO_DATA'
const SET_SUBSCRIPTION = 'SET_SUBSCRIPTION'
const SET_SUBSCRIPTION_LIVE_UPDATE = 'SET_SUBSCRIPTION_LIVE_UPDATE'

// app states
export const INITIAL = 'initial'
export const LANDING_PAGE = 'landing'
export const CRASHED = 'crashed'
export const REGISTERING = 'registering'
export const DISPLAYING_LOGIN = 'login'
export const DISPLAYING_DEMO_START = 'demoStart'
export const LOGGING_IN = 'loggingIn'
export const LOGGED_IN = 'loggedIn'
export const RUNNING = 'running'
export const EXPORTING = 'exporting'

// landing page visibility
const HIDE = 'hide'
const SHOW = 'show'


const StoreContext = createContext(null)
const StoreDispatchContext = createContext(null)

function action(type, payload) {
  if (payload) {
    return ({type, payload})
  }
  return ({type})
}

const initialStore = {
  appState: INITIAL,
  landingPageState: INITIAL,
  displayMainMenu: false,
  adding: false,
  section: 'chart',
  chartSection: 'chart',
  adminSection: 'dashboard',
  selectedYearMonth: getCurrentYearMonth(),
  showMainMenuIndicator: false,
  noData: false,
  subscriptionLiveUpdate: false,
}

function getSubscriptionLiveUpdate() {
  const liveTill = Number(getItem('liveSubscriptionUpdate'))
  if (!isNaN(liveTill)) {
    if (Date.now() < liveTill) {
      return true
    }
    else {
      removeItem('liveSubscriptionUpdate')
    }
  }
  return false
}

function isShowMainMenuIndicator() {
  return getItem('showMainMenuIndicator') === 'true'
}

function loadHomeScreenToken() {
  return getItem('homeScreenToken')
}

function getNoData() {
  const noData = getItem('noData')
  if (typeof noData !== 'undefined') {
    return noData === 'true'
  }
}

function executeErrorAction(errorAction, error, store) {
  if (errorAction === 'deleteUser') {
    deleteAccountItems()
    return {...store, appState: LANDING_PAGE}
  }
  return {...store, appState: CRASHED, error}
}

function getSectionChange(section, field, value, sectionObject) {
  if (sectionObject) {
    return {[section]: {...sectionObject, [field]: value}}
  }
  return {[section]: {[field]: value}}
}

export function getSettingChange(section, field, value, sectionObj) {
  return section ?
    getSectionChange(section, field, value, sectionObj) :
    {[field]: value}
}

function setSetting({section, field, value, dispatch}, store) {
  const change = getSettingChange(section, field, value, store.settings[section])
  const updatedSettings = {...store.settings, ...change}
  if (field === 'locale') {
    updateSettings(updatedSettings).then(() => {
      getSettings().then(settings => dispatch(action(SET_SETTINGS, settings)))
    })
  }
  else {
    updateSettings(updatedSettings)
  }
  return {...store, settings: updatedSettings}
}

function setDemoSetting({section, field, value}, store) {
  const change = getSettingChange(section, field, value, store.demoSettings[section])
  const updatedSettings = {...store.demoSettings, ...change}
  return {...store, demoSettings: updatedSettings}
}

function setDemoSettings(demoSettings, store) {
  return {...store, demoSettings}
}

export const StoreProvider = ({children}) => {
  const [store, dispatch] = useReducer(storeReducer, initialStore)
  return (
    <StoreContext.Provider value={store}>
      <StoreDispatchContext.Provider value={dispatch}>
        {children}
      </StoreDispatchContext.Provider>
    </StoreContext.Provider>
  )
}

export function useStore() {
  return useContext(StoreContext)
}

export function useDispatch() {
  return useContext(StoreDispatchContext)
}

export function useSetNoData() {
  const dispatch = useDispatch()
  return value => dispatch(action(SET_NO_DATA, value))
}

export function useIsNoData() {
  const store = useStore()
  const isDemoMode = useIsDemoMode()
  return store.noData === true && !isDemoMode
}

export function useSetLocale() {
  const updateSettings = useUpdateSettings()
  return locale => updateSettings('locale', locale)
}

export function useLocale() {
  const settings = useSettings()
  return settings?.locale || getCurrentLocale()
}

export function useLocaleCode() {
  return useLocale()?.code
}

export function useLang() {
  return useLocale()?.lang
}

export function useSetDemoSettings() {
  const dispatch = useDispatch()
  return settings => dispatch(action(SET_DEMO_SETTINGS, settings))
}

export function useSetting(name) {
  const settings = useSettings()
  const updateSettings = useUpdateSettings()
  const [value, setValue] = useState(settings[name])
  useEffect(() => {
    const prev = settings[name]
    if (prev !== value) {
      updateSettings('showBarChartInJournal', value, true)
    }
  }, [value])
  return [value, setValue]
}

export function useSeriesReducer() {
  return useSettings()?.seriesReducer || 'min'
}

export function useSettings() {
  const store = useStore()
  const isDemoMode = useIsDemoMode()
  if (isDemoMode) {
    return store.demoSettings
  }
  return store.settings
}

export function useUpdateSettings(section) {
  const dispatch = useDispatch()
  const isDemoMode = useIsDemoMode()
  return (field, value, falseAsUndefined) => {
    const actionType = isDemoMode ? SET_DEMO_SETTING : SET_SETTING
    const newValue = nullToUndefined(falseAsUndefined ? falseToUndefined(value) : value)
    return dispatch(action(actionType, {section, field, value: newValue, dispatch}))
  }
}

export function useHideDemoStart() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  return () => {
    navigate(searchParams.has('hs') ? -2 : -1)
    dispatch(action(HIDE_DEMO_START))
  }
}

export function useHideLogin() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  return () => {
    navigate('/')
    dispatch(action(HIDE_LOGIN))
  }
}

export function registerUser() {
  return action(REGISTER_USER)
}

export function registerError(msg) {
  return ({type: ERROR, error: 'Error occurred while registering: ' + msg})
}

export function useHomeScreenToken() {
  const store = useStore()
  return store.homeScreenToken
}

async function loadSettings(dispatch) {
  try {
    const settings = await getSettings()
    dispatch(settingsLoaded(settings))
  }
  catch (e) {
    sendCaughtError(e, 'App:loadSettings')
    dispatch(loadSettingsError(e))
  }
}

export function useStartSession() {
  const dispatch = useDispatch()
  return async sessionInfo => startSession(sessionInfo, dispatch)
}

async function startSession(sessionInfo, dispatch) {
  dispatch(sessionStarted(sessionInfo))
  await loadSettings(dispatch)
}

function sessionStarted(sessionInfo, dispatch) {
  return ({type: SESSION_STARTED, sessionInfo, dispatch})
}

export function settingsLoaded(settings) {
  return ({type: SETTINGS_LOADED, settings})
}

export function loadSettingsError(err) {
  const {message, info} = err
  const errorMessage = message || 'Error occurred when loading settings'
  if (info && info.action) {
    return ({type: ERROR_ACTION, action: info.action, error: errorMessage})
  }
  return ({type: ERROR, error: errorMessage})
}

export function loginError(err) {
  return ({type: ERROR, error: err.message})
}

export function loggingIn() {
  return ({type: LOG_IN})
}

export function displayLogin() {
  return ({type: DISPLAY_LOGIN})
}

export function landingPage() {
  return ({type: LANDING})
}

export function useAppState() {
  const store = useStore()
  return store?.appState
}

export function useLandingPageState() {
  const store = useStore()
  return store?.landingPageState
}

export function useSetAppState() {
  const dispatch = useDispatch()
  return appState => dispatch({type: SET_APP_STATE, appState})
}

export function useMenu(menu) {
  const store = useStore()
  const dispatch = useDispatch()
  const showMenu = () => dispatch({type: SET_DISPLAY_MENU, menu, display: true})
  const hideMenu = () => dispatch({type: SET_DISPLAY_MENU, menu, display: false})
  return [store?.[`${menu}_menu`], showMenu, hideMenu]
}

export function setNoData(noData) {
  return {type: SET_NO_DATA, payload: noData}
}

export function useShowMainMenuIndicator() {
  const store = useStore()
  const isDemoMode = useIsDemoMode()
  return Boolean(store?.showMainMenuIndicator) && !isDemoMode
}

export function useStatusLabel() {
  const {t} = useTranslation()
  const state = useAppState()
  switch (state) {
    case REGISTERING:
      return t('startingApp')
    case LOGGING_IN:
      return t('loggingIn')
    case LOGGED_IN:
      return t('loggedIn')
    case EXPORTING:
      return t('exporting')
    default:
      return ''
  }
}

export function useErrorText() {
  return useStore().error
}

export function useScale() {
  const settings = useSettings()
  return settings?.scale
}

export function useAddReading() {
  const setAdding = useSetAdding()
  const navigate = useNavigate()
  return () => {
    setAdding(true)
    navigate('/')
  }
}

export function useSetAdding() {
  const dispatch = useDispatch()
  return adding => dispatch(action(SET_ADDING, adding))
}

export function useAdding() {
  return Boolean(useStore()?.adding)
}

export function useSetChartSection() {
  const dispatch = useDispatch()
  return section => dispatch(action(SET_CHART_SECTION, section))
}

export function useChartSection() {
  return useStore()?.chartSection
}

export function useSetAdminSection() {
  const dispatch = useDispatch()
  return (section) => dispatch(action(SET_ADMIN_SECTION, section))
}

export function useAdminSection() {
  return useStore()?.adminSection
}


export function useDemoMode() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const isDemoMode = useIsDemoMode()
  const enterDemoMode = () => dispatch(action(ENTER_DEMO_MODE))
  const exitDemoMode = () => {
    dispatch(action(EXIT_DEMO_MODE))
    navigate('/')
    window.location.reload()
  }
  const leaveDemoMode = () => dispatch(action(EXIT_DEMO_MODE))
  return {isDemoMode, enterDemoMode, exitDemoMode, leaveDemoMode}
}

export function useIsDemoMode() {
  const store = useStore()
  return Boolean(store?.demoMode)
}

export function usePrinting() {
  const isPrinting = Boolean(useStore()?.printing)
  const printingContext = useStore()?.printingContext
  return isPrinting ? {isPrinting, printingContext} : {isPrinting}
}

export function useStartPrinting() {
  const dispatch = useDispatch()
  return printingContext => dispatch(action(PRINT, printingContext))
}

export function useStopPrinting() {
  const dispatch = useDispatch()
  return () => dispatch(action(STOP_PRINTING))
}

export function useHistoricalInputData() {
  const store = useStore()
  return store.historicalInput || {}
}

export function useSetHistoricalInput() {
  const dispatch = useDispatch()
  return data => {
    if (data) {
      const {historicalInput, nextDateTime} = data
      const {times} = historicalInput
      dispatch(action(SCHEDULE_HISTORICAL_INPUT, {times, nextDateTime}))
      setTimeout(() => {
        dispatch(action(SET_ADDING, true))
      }, HISTORICAL_INPUT_DELAY)
    }
    else {
      dispatch(action(RESET_HISTORICAL_INPUT))
    }
  }
}

export function useSubscription() {
  const store = useStore()
  return store?.subscription
}

export function useSetSubscription() {
  const dispatch = useDispatch()
  return subscription => dispatch(action(SET_SUBSCRIPTION, subscription))
}

export function useIsSubscriptionLiveUpdate() {
  const store = useStore()
  return Boolean(store?.subscriptionLiveUpdate)
}

export function useSetSubscriptionLiveUpdate() {
  const dispatch = useDispatch()
  return live => dispatch(action(SET_SUBSCRIPTION_LIVE_UPDATE, live));
}

export function useHasPremium() {
  const subscription = useSubscription()
  return isPremium(subscription)
}

function saveParam(param, value) {
  if (value) {
    setItem(param, true)
  }
  else {
    removeItem(param)
  }
  return value
}

function storeReducer(store, action) {
  switch (action.type) {
    case SET_SETTING:
      return setSetting(action.payload, store)
    case SET_SETTINGS:
      return {...store, settings: action.payload}
    case SET_DEMO_SETTING:
      return setDemoSetting(action.payload, store)
    case SET_DEMO_SETTINGS:
      return setDemoSettings(action.payload, store)
    case SET_ADDING:
      return {...store, adding: action.payload}
    case SET_CHART_SECTION:
      return {...store, chartSection: action.payload}
    case SET_ADMIN_SECTION:
      return {...store, adminSection: action.payload}
    case SET_SELECTED_YEAR_MONTH:
      return {...store, selectedYearMonth: action.payload}
    case ENTER_DEMO_MODE:
      return {...store, demoMode: true, appState: RUNNING, landingPageState: HIDE}
    case EXIT_DEMO_MODE:
    case HIDE_DEMO_START:
      return {...store, demoMode: false, ...(isLoggedIn() ? {appState: RUNNING} : {appState: LANDING_PAGE, landingPageState: SHOW})}
    case DISPLAY_DEMO_START:
      return {...store, appState: DISPLAYING_DEMO_START, landingPageState: HIDE}
    case DISPLAY_LOGIN:
      return {...store, appState: DISPLAYING_LOGIN, landingPageState: HIDE}
    case HIDE_LOGIN:
      return {...store, appState: LANDING_PAGE, landingPageState: SHOW}
    case REGISTER_USER:
      return {...store, appState: REGISTERING, landingPageState: HIDE}
    case SESSION_STARTED:
      return {
        ...store,
        ...action.sessionInfo, // = {userId, sessionToken, subscription}
        appState: LOGGED_IN,
        homeScreenToken: loadHomeScreenToken()
      }
    case SETTINGS_LOADED:
      const localSettings = {
        showMainMenuIndicator: isShowMainMenuIndicator(),
        noData: getNoData(),
        subscriptionLiveUpdate: getSubscriptionLiveUpdate(),
      }
      return {...store, ...localSettings, settings: action.settings, appState: RUNNING}
    case SET_NO_DATA:
      saveParam('noData', action.payload)
      return action.payload ? {...store, noData: true} : exclude('noData', store)
    case SET_SUBSCRIPTION:
      return patch(store, {subscription: action.payload})
    case SET_SUBSCRIPTION_LIVE_UPDATE:
      return patch(store, {subscriptionLiveUpdate: action.payload})
    case LANDING:
      return {...store, appState: LANDING_PAGE}
    case LOG_IN:
      return {...store, appState: LOGGING_IN}
    case ERROR:
      return {...store, appState: CRASHED, error: action.error}
    case ERROR_ACTION:
      return executeErrorAction(action.action, action.error, store)
    case SCHEDULE_HISTORICAL_INPUT:
      const {times, nextDateTime} = action.payload
      return {...store, historicalInput: {times, nextDateTime}}
    case RESET_HISTORICAL_INPUT:
      return exclude('historicalInput', store)
    case SET_APP_STATE:
      return {...store, appState: action.appState}
    case SET_DISPLAY_MENU:
      return {...store, [`${action.menu}_menu`]: action.display}
    case PRINT:
      return {...store, printing: true, printingContext: action.payload}
    case STOP_PRINTING:
      return {...store, printing: false}

    default:
      throw new Error("Unknown type in action " + JSON.stringify(action))
  }
}