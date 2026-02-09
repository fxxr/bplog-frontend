import {apiUrl} from '../services/services.js'
import {isStr} from './utils.js'
import {getSessionToken} from '../services/auth.js'
import {useEffect} from 'react'

export function useServerEventSourcing(path, handler, withAuth = false, enabled) {
  const deps = enabled === undefined ? [] : [enabled]
  useEffect(() => {
    if (enabled === undefined || enabled) {
      const {on, end, abort} = serverEventSourcing(path, withAuth)
      handler({on, end})
      return abort
    }
  }, deps)
}

export function serverEventSourcing(path, withAuthorization) {
  const abortController = new AbortController()
  const removeSignal = {signal: abortController.signal}
  const auth = withAuthorization ? `?sessionToken=${getSessionToken()}` : ''
  const eventSource = new EventSource(`${apiUrl}${path}${auth}`)
  const deserialize = data => isStr(data) && data.startsWith('{') ? JSON.parse(data) : data
  const on = (evt, handler) => {
    eventSource.addEventListener(evt, event => handler(deserialize(event.data)), removeSignal)
  }
  const end = () => {
    eventSource.close()
  }
  const abort = () => {
    abortController.abort()
    eventSource.close()
  }
  return {on, end, abort}
}