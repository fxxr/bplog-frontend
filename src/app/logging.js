import {url} from '../services/services.js'
import {getItemSafely} from './storage.js'
import {uuidv7} from 'uuidv7'
import {include, isMobile, isStandalone, isStr} from './utils.js'


export function installErrorHandler() {
  window.onerror = (msg, source, lineNo, columnNo, error) => {
    if (
      msg !== 'ResizeObserver loop completed with undelivered notifications.' &&
      msg !== 'Script error.'
    ) {
      const err = {
        message: error?.message || msg,
        stack: error?.stack
      }
      const src = `${source}:${lineNo}:${columnNo}`
      sendRuntimeError(err, src)
    }

    return true
  }
}

export function sendCaughtError(error, source) {
  sendError(error, source)
}

export function sendRuntimeError(error, source) {
  sendError(error, source, 'rt')
}

export function sendReactError(error, source) {
  sendError(error, source, 'react')
}

async function sendError(error, source, kind) {
  const message = isStr(error) ? error : error.message
  const stack = error?.stack
  const status = error?.status
  const err = {
    id: uuidv7(),
    ctime: new Date().toString(),
    type: 'error',
    message,
    stack,
    userId: getItemSafely('userId')
  }
  const optional = {
    rt: kind === 'rt' ? true : undefined,
    react: kind === 'react' ? true : undefined,
    mobile: isMobile() ? true : undefined,
    standalone: isStandalone() ? true : undefined,
    source,
    status
  }
  console.log(`ERROR: ${message}\nSTACK:\n${stack}`)
  navigator.sendBeacon(url('/log'), JSON.stringify(include(optional, err)))
}