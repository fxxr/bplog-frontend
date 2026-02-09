const appPrefix = 'bp'


function getKey(prop, userPrefix) {
  return getUserKey(prop, userPrefix ?? getCurrentUserPrefix())
}

function getUserKey(prop, userPrefix) {
  if (userPrefix && prop) {
    return `${appPrefix}_${userPrefix}_${prop}`
  }
}

function getCommonKey(prop) {
  if (prop) {
    return `${appPrefix}_${prop}`
  }
}

export function setItem(prop, value) {
  const key = getKey(prop)
  if (key) {
    localStorage.setItem(key, value)
  }
}

export function setCommonItem(prop, value) {
  const key = getCommonKey(prop)
  if (key) {
    localStorage.setItem(key, value)
  }
}

export function getItem(prop, userPrefix) {
  const key = getKey(prop, userPrefix)
  return getValue(key)
}

export function getCommonItem(prop) {
  const key = getCommonKey(prop)
  return getValue(key)
}

function getValue(key) {
  if (key) {
    const value = localStorage.getItem(key)
    return value === null ? undefined : value
  }
}

export function setItemIfTrue(prop, value) {
  if (value) {
    setItem(prop, true)
  }
  else {
    removeItem(prop)
  }
}

export function getItemSafely(prop) {
  try {
    return getItem(prop)
  }
  catch (_err) {}
}

export function removeItem(prop) {
  const propKey = getKey(prop)
  if (propKey) {
    localStorage.removeItem(propKey)
  }
}

export function removeCommonItem(prop) {
  const propKey = getCommonKey(prop)
  if (propKey) {
    localStorage.removeItem(propKey)
  }
}

export function isLoggingIn() {
  const loggingInKey = `${appPrefix}_loggingIn`
  const loginStart = localStorage.getItem(loggingInKey)
  if (loginStart) {
    return Date.now() - loginStart < 30 * 1000
  }
  return false
}

export function setCurrentUser(userId) {
  setCurrentUserPrefix(findVacantUserPrefix(userId))
}

export function findVacantUserPrefix(userId) {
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
      prefix = userId.substring(0, prefix.length + 1)
    }
    else {
      return prefix
    }
  }
  return userId
}

export function setCurrentUserPrefix(prefix) {
  localStorage.setItem(`${appPrefix}_currentUserPrefix`, prefix)
}

function getCurrentUserPrefix() {
  return localStorage.getItem(`${appPrefix}_currentUserPrefix`)
}

export function deleteAccountItems() {
  if (true) return
  const currentUserPrefix = getCurrentUserPrefix()
  if (currentUserPrefix) {
    const prefix = `${appPrefix}_${currentUserPrefix}_`
    const keys = []
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(prefix)) {
        keys.push(key)
      }
    }
    for (const key of keys) {
      localStorage.removeItem(key)
    }
    localStorage.removeItem(`${appPrefix}_currentUserPrefix`)
  }
}

export function listAccounts() {
  const result = []
  const keys = Object.keys(localStorage)
  let num = 1
  for (const key of keys) {
    if (key.startsWith(`${appPrefix}_`) && key.endsWith('_userId')) {
      const prefix = key.substring(0, key.indexOf('_userId') + 1)
      if (typeof localStorage.getItem(`${prefix}authToken`) === 'string') {
        const userId = localStorage.getItem(key)
        const userPrefix = key.substring(`${appPrefix}_`.length, key.indexOf('_userId'))
        const userTitle = localStorage.getItem(`${prefix}userTitle`) ?? (num++)
        result.push({userId, userPrefix, userTitle})
      }
    }
  }
  return result
}