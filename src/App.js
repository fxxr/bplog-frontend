import React, {Suspense, useEffect, useLayoutEffect, useState} from 'react'
import './css/colors.css'
import './css/styles.css'
import './css/readings.css'
import './css/editor.css'
import './css/light.css'

import {
  displayLogin,
  loggingIn,
  useAppState,
  useDemoMode,
  useDispatch,
  useErrorText,
  useHomeScreenToken,
  useLocale, useMenu,
  usePrinting,
  useStartSession,
  useStopPrinting,
  useLandingPageState,
  landingPage, StoreProvider
} from './app/store'
import {installErrorHandler} from './app/logging.js'
import {initI18n} from './app/messages.js'
import {BrowserRouter, Route, Routes, useLocation, useNavigate, useSearchParams} from 'react-router-dom'
import {initSession, refreshSessionToken} from './services/auth.js'
import {
  cls,
  createContainer,
  emptyToDefault,
  firefox,
  isArr,
  isStandaloneIos,
  isStr,
  standalone,
  toCamelCase,
  trimPrefix,
  when
} from './app/utils.js'
import {hit} from 'virtual:analytics'
import {ErrorMessage} from './components/messages.js'
import {useTranslation} from 'react-i18next'
import Button from './components/Button.js'
import {useIsMobile} from './app/hooks.js'
import i18n from 'i18next'
import ReadingsScreen from './screens/ReadingsScreen.js'
import {ExportScreen} from './screens/ExportScreen.js'
import SettingsScreen from './screens/SettingsScreen.js'
import DesktopScreen from './screens/DesktopScreen.js'
import DemoStartScreen from './screens/DemoStartScreen.js'
import DemoBar from './components/DemoBar.js'
import {ErrorBoundary} from 'react-error-boundary'
import ErrorFallback from './components/ErrorFallback.js'
import {StatusLabel} from './app/labels.js'
import {PrintPage} from './reports/PrintPage.js'
import {listAccounts} from './app/storage.js'
import {sendReactError} from './app/logging.js'
import {adminSections} from './services/admin.js'
import LoadingIndicator from './components/LoadingIndicator.js'
import ChartScreen from './screens/ChartScreen.js'
import LoginScreen from './auth/LoginScreen.js'
import {RefLinkScreen} from './ref/RefLinkScreen.js'
import {RefereesScreen} from './ref/RefereesScreen.js'
import {Registration} from './auth/Registration.js'
import {PremiumScreen} from './subscription/PremiumScreen.js'
import {refreshSubscription, shouldRefreshSubscription, useLiveUpdateSubscription} from './subscription/subscription.js'
import {setSessionRefreshResolver} from './services/services.js'
import {AmPmScreen} from './screens/AmPmScreen.js'
import {OrderScreen} from './payments/Order.js'
import {LoginConfirmationScreen} from './auth/LoginRequestResolver.js'
import {LoginProviderScreen} from './screens/LoginProviderScreen.js'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'

initI18n()

const MainContainer = createContainer(cls('main-container theme', {standalone, firefox}))
const ErrorBlock = createContainer('error-block')

const ErrorContainer = ({tryAgainHandler}) => {
  return (
    <ErrorBlock>
      <Error/>
      <TryAgainButton handler={tryAgainHandler}/>
    </ErrorBlock>
  )
}

const Error = () => {
  const errorMessage = useErrorText()
  return <ErrorMessage>{errorMessage}</ErrorMessage>
}

const TryAgainButton = ({handler}) => {
  const {t} = useTranslation()
  return <Button onClick={handler} primary>{t('tryAgain')}</Button>
}

const landingSections = ['landing-header', 'landing-content', 'landing-footer']

function hideLandingPage() {
  for (const landingSection of landingSections) {
    const section = document.getElementById(landingSection)
    section.style.display = 'none'
  }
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
  for (const landingSection of landingSections) {
    const section = document.getElementById(landingSection)
    section.style.display = 'flex'
  }
}

function enableLandingPageImages() {
  for (const img of document.querySelectorAll('img')) {
    img.src = img.getAttribute('data-src')
  }
  for (const source of document.querySelectorAll('picture > source')) {
    source.srcset = source.getAttribute('data-srcset')
  }
}

function hasAccounts() {
  const accounts = listAccounts()
  return accounts?.length > 0
}

function extractComponentLine(stack) {
  const line = stack ? stack.split('\n')?.[1] : undefined
  return trimPrefix('    at ', line)
}

function onError(error, info) {
  const message = error.message
  const stack = info.componentStack
  const source = extractComponentLine(stack)
  const err = {message, stack}
  sendReactError(err, source)
}

function fallbackRender({error}) {
  const err = {message: error?.message, stack: error?.stack}
  return <ErrorFallback error={err} />
}

function adminPath(s) {
  return `/a${s === 'dashboard' ? '' : '/' + s}`
}

const desktop = section => <DesktopScreen section={section}/>
const chartScreen = section => <ChartScreen section={section}/>
const exportScreen = () => <ExportScreen/>
const diaryAmPm = () => <AmPmScreen/>
const admin = (platform, section) => {
  const Admin = React.lazy(() => import(`./admin/admin${platform}.js`))
  return <Suspense fallback={<LoadingIndicator/>}>
    <Admin section={section}/>
  </Suspense>
}

const StatusContainer = createContainer('status-container screen-center')
const status = () => (
  <StatusContainer>
    <StatusLabel/>
  </StatusContainer>
)

const charts =['chart', 'distribution', 'mean', 'pp']

const mobileRoutes = () => (
  <Routes>
    <Route index element={<ReadingsScreen/>}/>
    <Route path="/start" element={<Registration/>}/>
    <Route path="/login-confirmation" element={<LoginConfirmationScreen/>}/>
    <Route path="/charts" element={chartScreen('chart')}/>
    <Route path="/am-pm" element={diaryAmPm()}/>
    <Route path="/export" element={exportScreen()}/>
    <Route path="/settings" element={<SettingsScreen/>}/>
    <Route path="/invite-friend" element={<RefLinkScreen/>}/>
    <Route path="/login-provider" element={<LoginProviderScreen/>}/>
    <Route path="/referees" element={<RefereesScreen/>}/>
    <Route path="/demo" element={<DemoStartScreen/>}/>
    <Route path="/premium" element={<PremiumScreen/>}/>
    <Route path="/order" element={<OrderScreen/>}/>
    {charts.map(chart => (
      <Route key={chart} path={`/${chart}`} element={chartScreen(chart)}/>
    ))}
    {adminSections.map(s => (
      <Route key={s} path={adminPath(s)} element={admin('Mobile', s)}/>
    ))}
  </Routes>
)

function desktopRoute(path, section) {
  return <Route key={path} path={`/${path}`} element={desktop(section ?? path)}/>
}

const desktopSections = [
  'chart',
  'distribution',
  'mean',
  'pp',
  "am-pm",
  'export',
  'settings',
  'referees',
  'account',
  'premium',
  'order',
  'help',
]

const desktopRoutes = () => (
  <Routes>
    <Route index element={desktop('readings')}/>
    <Route path="/start" element={<Registration/>}/>
    <Route path="/demo" element={<DemoStartScreen/>}/>
    {desktopRoute('login-provider', 'loginProvider')}
    {desktopRoute('invite-friend', 'refLinkProvider')}
    {desktopSections.map(s => desktopRoute(s))}
    {adminSections.map(s => (
      <Route key={s} path={adminPath(s)} element={admin('Desktop', s)}/>
    ))}
  </Routes>
)


const BplogApp = () => {
  const {t} = useTranslation()
  const appState = useAppState()
  const landingPageState = useLandingPageState()
  const locale = useLocale()
  const dispatch = useDispatch()
  const homeScreenToken = useHomeScreenToken();
  const isMobile = useIsMobile()
  const {isDemoMode, exitDemoMode} = useDemoMode()
  const {isPrinting, printingContext} = usePrinting()
  const stopPrinting = useStopPrinting()
  const location = useLocation()
  const {pathname} = location
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const startSession = useStartSession()
  const [savedAccounts, setSavedAccounts] = useState([])
  const [displayMainMenu] = useMenu('main')

  useEffect(() => {
    if (homeScreenToken) {
      setSearchParams({hs: homeScreenToken})
    }
  }, [homeScreenToken, pathname])

  useEffect(() => {
    installErrorHandler()
    if (isStandaloneIos() && searchParams.has('hs')) {
      navigate('/')
    }
    setSessionRefreshResolver(refreshSessionToken)
    tryToStartSession(pathname.endsWith('/login'))
  }, [])

  useLiveUpdateSubscription()

  useEffect(() => {
    if (isPrinting) {
      window.print()
      setTimeout(() => stopPrinting(), 200)
    }
  }, [isPrinting])

  useEffect(() => {
    if (locale) {
      i18n.changeLanguage(locale.lang)
    }
  }, [locale])

  useLayoutEffect(() => {
    if (landingPageState === 'show') {
      showLandingPage()
    }
    else if (landingPageState === 'hide') {
      hideLandingPage()
    }
  }, [landingPageState])

  useEffect(() => {
    if (!isDemoMode) {
      const pathItems = emptyToDefault(trimPrefix('/', location.pathname), 'home').split('/')
      const titleKey = 'page.' + pathItems.map(toCamelCase).join('.')
      const pageTitle = t(titleKey)
      if (pageTitle !== titleKey) {
        hit(location.pathname, pageTitle)
      }
    }
  }, [location])

  async function tryToStartSession(isLogin) {
    const sessionInfo = initSession()
    if (sessionInfo) {
      await startSession(sessionInfo)
      // noinspection ES6MissingAwait
      if (shouldRefreshSubscription()) {
        refreshSubscription()
      }
    }
    else {
      setSavedAccounts(listAccounts())
      if (isLogin) {
        dispatch(displayLogin())
      }
      else {
        dispatch(landingPage())
      }
    }
  }

  function tryAgain() {
    tryToStartSession()
  }

  const whenAppState = (state, block) => {
    const stateMatches =
      isStr(state) && state === appState ||
      isArr(state) && state.includes(appState)
    return when(stateMatches, block)
  }

  const login = () => <LoginScreen savedAccounts={savedAccounts}/>

  const error = () => (
    <StatusContainer>
      <ErrorContainer tryAgainHandler={tryAgain}/>
    </StatusContainer>
  )

  if (isPrinting) {
    return <PrintPage printingContext={printingContext}/>
  }

  const isReg = pathname.endsWith('/start') || pathname.endsWith('/demo')
  if (appState === 'landing' && !isReg) {
    return null
  }

  const routes = () => isMobile ? mobileRoutes() : desktopRoutes()
  return (<>
    <DemoBar isDemo={isDemoMode} exit={exitDemoMode}/>
    <MainContainer className={cls({mobile: isMobile, noMargins: displayMainMenu})}>
      {whenAppState(['landing', 'running', 'exporting', 'demoStart'], routes)}
      {whenAppState('login', login)}
      {whenAppState(['registering', 'loggingIn', 'loggedIn'], status)}
      {whenAppState('error', error)}
    </MainContainer>
  </>)
}

const App = () => {
  const queryClient = new QueryClient()

  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <StoreProvider>
          <ErrorBoundary fallbackRender={fallbackRender} onError={onError}>
            <BplogApp/>
          </ErrorBoundary>
        </StoreProvider>
      </QueryClientProvider>
    </BrowserRouter>
  )
}

export default App