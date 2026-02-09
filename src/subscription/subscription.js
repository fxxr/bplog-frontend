import {getJsonResponse, handleError} from '../services/services.js'
import {parseSessionPayload, saveSessionToken, setSessionToken} from '../services/auth.js'
import {getItem, removeItem, setItem} from '../app/storage.js'
import {useEffect} from 'react'
import {useIsSubscriptionLiveUpdate, useSetSubscription, useSetSubscriptionLiveUpdate} from '../app/store.js'
import {MIDNIGHT, parseLocalDate, toMillis} from '../app/dates.js'
import {convert, LocalDate} from '@js-joda/core'
import {useServerEventSourcing} from '../app/sse.js'

let _currentSubscription

export function setCurrentSubscription(subscription) {
  _currentSubscription = subscription
}

export function getCurrentSubscription() {
  return _currentSubscription
}

export function isPremium(subscription) {
  return subscription?.type === 'premium'
}

export function hasPremiumSubscription() {
  return isPremium(_currentSubscription)
}

export function isValidPremiumSubscription(subscription) {
  return subscription?.type === 'premium' && subscription.end &&
    LocalDate.now().compareTo(parseLocalDate(subscription.end)) <= 0
}

export function useRefreshSubscription() {
  const setSubscription = useSetSubscription()
  useEffect(() => {
    updateSubscription(setSubscription)
  }, [])
}

export function useUpdateSubscription(subscription) {
  const setSubscription = useSetSubscription()
  const shouldUpdateSubscription = s => s?.end !== getCurrentSubscription()?.end

  useEffect(() => {
    if (subscription) {
      if (shouldUpdateSubscription(subscription)) {
        updateSubscription(setSubscription)
      }
    }
  }, [subscription])
}

export function useLiveUpdateSubscription() {
  const subscriptionLiveUpdate = useIsSubscriptionLiveUpdate()
  const setLiveSubscriptionUpdate = useSetSubscriptionLiveUpdate()
  const setSubscription = useSetSubscription()
  const eventHandler = ({on, end}) => {
    on('updateSubscription', () => {
      updateSubscription(setSubscription)
      setLiveSubscriptionUpdate(false)
      removeItem('liveSubscriptionUpdate')
      end()
    })
  }
  useServerEventSourcing('/subscription/update/live', eventHandler, true, subscriptionLiveUpdate)
}

async function updateSubscription(setSubscription) {
  const newSubscription = await refreshSubscription()
  if (newSubscription) {
    setSubscription(newSubscription)
  }
}

export async function refreshSubscription() {
  const resp = await getJsonResponse('/subscription/update')
  if (resp.ok) {
    const {sessionToken} = await resp.json()
    const sessionData = parseSessionPayload(sessionToken)
    saveSessionToken(sessionToken)
    setSessionToken(sessionToken, sessionData)
    return sessionData?.subscription
  }
  else if (resp.status === 304) {
    // not changed, do nothing
  }
  else {
    await handleError(resp, 'fetching subscription update')
  }
}

export function shouldRefreshSubscription() {
  const nextSubscriptionUpdate = Number(getItem('nextSubscriptionUpdate'))
  return Number.isInteger(nextSubscriptionUpdate) && Date.now() > nextSubscriptionUpdate
}

export function scheduleNextSubscriptionUpdate(subscription) {
  const isValidPremium = isValidPremiumSubscription(subscription)
  if (isValidPremium) {
    removeItem('dailySubscriptionUpdate')
    removeItem('liveSubscriptionUpdate')

    const scheduledUpdate = Number(getItem('nextSubscriptionUpdate'))
    const subscriptionEnd = toMillis(parseLocalDate(subscription.end), MIDNIGHT)
    if (Number.isNaN(scheduledUpdate) || scheduledUpdate > subscriptionEnd) {
      setItem('nextSubscriptionUpdate', subscriptionEnd)
    }
  }
  else {
    const dailySubscriptionUpdate = Boolean(getItem('dailySubscriptionUpdate'))
    if (dailySubscriptionUpdate) {
      const tomorrowAtMidnight = convert(LocalDate.now().plusDays(1).atStartOfDay()).toEpochMilli()
      setItem('nextSubscriptionUpdate', tomorrowAtMidnight)
    }
    else {
      removeItem('nextSubscriptionUpdate')
    }
  }
}