import {useTranslation} from 'react-i18next'
import React, {useEffect} from 'react'
import {
  LANDING_PAGE,
  registerError,
  REGISTERING,
  registerUser,
  RUNNING,
  setNoData,
  useAppState,
  useDispatch,
  useStartSession
} from '../app/store.js'
import {Navigate, useNavigate, useSearchParams} from 'react-router-dom'
import {initSession} from '../services/auth.js'
import {register, reLogin} from '../services/user.js'
import {sendCaughtError} from '../app/logging.js'
import {ScreenCenter} from '../screens/screens.js'
import {getCommonItem, listAccounts, removeCommonItem, setCommonItem} from '../app/storage.js'

export const Registration = () => {
  const {t} = useTranslation()
  const appState = useAppState()
  const startSession = useStartSession()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    if (appState === LANDING_PAGE) {
      regUser()
    }
  }, [])

  async function regUser() {
    // check if the reg data has already arrived
    const sessionInfo = initSession()
    const REG_KEY = 'registering'
    if (sessionInfo) {
      await startSession(sessionInfo)
    }
    else {
        const registeringLock = getCommonItem(REG_KEY)
        if (!registeringLock) {
          setCommonItem(REG_KEY, Date.now())
          try {
            const accounts = listAccounts()
            if (accounts?.length > 0) {
              const firstAccount = accounts[0]
              const sessionInfo = await reLogin(firstAccount.userPrefix)
              await startSession(sessionInfo)
              navigate('/')
            }
            else {
              dispatch(registerUser())
                const refCode = getCommonItem('refCode') ?? getRefCodeFromParams(searchParams)
                const regInfo = await register(refCode)
                if (regInfo) {
                  dispatch(setNoData(true))
                  const {userId, sessionToken} = regInfo
                  await startSession({userId, sessionToken})
                }
              }
          }
          catch (e) {
            sendCaughtError(e, 'App:regUser')
            dispatch(registerError(e?.message))
          }
          finally {
            removeCommonItem(REG_KEY)
          }
      }
    }
  }

  switch (appState) {
    case REGISTERING: return <ScreenCenter><div>{t('registering')}...</div></ScreenCenter>
    case RUNNING: return <Navigate to="/"/>
    default: return null
  }
}

function getRefCodeFromParams(params) {
  if (params.get('r')) {
    const code = params.get('r')
    if (/^[0-9a-z]+$/.test(code)) {
      return code
    }
  }
}