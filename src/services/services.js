import {getCurrentUserId, getSessionToken, isLoggedIn} from './auth.js'
import {include, isDevelopment} from '../app/utils.js'
import {LocalDateTime} from '@js-joda/core'
import {useQuery} from '@tanstack/react-query'

export const apiUrl =
  `${window.location.protocol}//${window.location.hostname}${isDevelopment() ? ':3001' : ''}/api`

let sessionRefreshResolver

export function setSessionRefreshResolver(resolver) {
  sessionRefreshResolver = resolver
}

function withAuthorizationAndUserTime(baseJsonHeaders) {
  const sessionToken = getSessionToken()
  const userTime = LocalDateTime.now().toString()
  const Authorization = sessionToken ? `Bearer ${sessionToken}` : undefined
  return include({Authorization, 'X-UserTime': userTime}, baseJsonHeaders)
}

function jsonHeaders() {
  return withAuthorizationAndUserTime({
    Accept: "application/json",
    "Content-Type": "application/json;charset=UTF-8",
  })
}

function textHeaders() {
  return withAuthorizationAndUserTime({
    Accept: "text/plain",
    "Content-Type": "text/plain;charset=UTF-8",
  })
}

export function url(path) {
  return apiUrl + path
}

export async function handleError(resp, errorContext) {
  const response = await tryParseJson(resp)
  const msg = response?.error ||
    `An error occurred (${resp.status}) while ${errorContext} for ${getCurrentUserId()}`
  const err = new Error(msg)
  err.status = resp.status
  err.recover = response?.recover
  throw err
}

async function tryParseJson(resp) {
  if (resp.bodyJson) {
    return resp.bodyJson
  }
  const text = resp.bodyText ?? await resp.text()
  if (text) {
    resp.bodyText = text
    try {
      return JSON.parse(text)
    }
    catch (e) {
      return {error: text}
    }
  }
}

export async function getText(path) {
  if (!isLoggedIn()) {
    return {}
  }
  const options = {
    method: "GET",
    headers: textHeaders()
  }
  const resp = await fetch(url(path), options)
  if (resp.ok) {
    return resp.text()
  }
  else {
    await handleError(resp, `fetching text data from ${path}`)
  }
}

export function useJsonQuery(queryKey) {
  const path = `/${queryKey.join('/')}`
  const queryFn = () => getJson(path)
  return useQuery({queryKey, queryFn})  // {data, isPending, error}
}

export async function getJson(path) {
  return await tryGetJson(path, true)
}

async function tryGetJson(path, tryToRecover) {
  const resp = await getJsonResponse(path)
  if (resp.ok) {
    return await resp.json()
  }
  else {
    if (tryToRecover) {
      return await handleExpiredSession(resp, () => tryGetJson(path, false))
    }
  }
  await handleError(resp, `fetching json data from ${path}`)
}

async function handleExpiredSession(resp, retry, errorContext) {
  if (resp.status === 401) {
    const jsonResponse = await getJsonBody(resp)
    if (jsonResponse && jsonResponse.recover === 'refresh-session-token') {
      if (sessionRefreshResolver) {
        await sessionRefreshResolver()
        return await retry()
      }
    }
  }
  await handleError(resp, errorContext)
}

async function getJsonBody(resp) {
  try {
    const json = resp.bodyJson ?? await resp.json()
    resp.bodyJson = json
    return json
  }
  catch (e) {
    console.error(e)
  }
}

export async function getJsonResponse(path) {
  const options = {
    method: "GET",
    headers: jsonHeaders()
  }
  return await fetch(url(path), options)
}

export async function postJson(path, data) {
  const body = JSON.stringify(data)
  return await sendRequest('POST', path, body, `posting data to ${path}`)
}

export async function putJson(path, data) {
  const body = JSON.stringify(data)
  return await sendRequest('PUT', path, body, `updating ${path}`)
}

export async function sendDelete(path) {
  return await sendRequest('DELETE', path, undefined, `deleting ${path}`)
}

async function sendRequest(method, path, body, errorContext) {
  return await trySendRequest(method, path, body, errorContext, true)
}

async function trySendRequest(method, path, body, errorContext, tryToRecover) {
  const headers = jsonHeaders()
  const options = include({body}, {method, headers})
  const resp = await fetch(url(path), options)
  if (resp.ok) {
    const responseText = await resp.text()
    if (responseText) {
      try {
        return JSON.parse(responseText)
      }
      catch (e) {
        return responseText
      }
    }
  }
  else {
    if (tryToRecover) {
      return await handleExpiredSession(resp, () => trySendRequest(method, path, body, errorContext, false), errorContext)
    }
    await handleError(resp, errorContext)
  }
}