import React, {Suspense} from 'react'
import './css/loading.css'

const appPrefix = 'bp'
const WaitingIcon = () => <img src="/icons/tube-spinner.svg" width={48} height={48} alt="Loading..."/>

export const Starter = () => {
  const sessionToken = getItem('sessionToken')
  const {pathname, search} = window.location
  const shouldStartApp = sessionToken ||
    pathname === '/login' || pathname === '/start' || pathname === '/demo' ||
    search.includes('lc=') || search.includes('hs=')
  if (shouldStartApp) {
    const App = React.lazy(() => import('./App.js'))
    return (
      <Suspense fallback={<div className="loading-app"><WaitingIcon/></div>}>
        <App/>
      </Suspense>
    )
  }
  else {
    return null
  }
}

function getItem(prop) {
  return localStorage.getItem(getUserKey(prop))
}

function getUserKey(prop) {
  const currentUserPrefix = getCurrentUserPrefix()
  if (currentUserPrefix && prop) {
    return `${appPrefix}_${currentUserPrefix}_${prop}`
  }
}

function getCurrentUserPrefix() {
  return localStorage.getItem(`${appPrefix}_currentUserPrefix`)
}
