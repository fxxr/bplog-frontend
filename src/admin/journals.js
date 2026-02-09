import {iff, trimPrefix, trimSuffix} from '../app/utils.js'

const recId = r => ['...' + r.id?.substring(r.id.length - 4), r.id ?? '']
const dateTime = (r, v) => [formatDateTime(r.date, Boolean(v)), r.date?.replace('T', ' ')]
const userId = r => r.userId
const userIdShort = r => iff(r.userId, () => [r.userId.substring(0, 4) + '...', r.userId])
const browserDevice = r => getShortenedBrowser(r.userAgent) + ', ' + getShortenedDevice(r.userAgent)
const browser = r => getBrowser(r.userAgent)
const deviceFull = r => getDevice(r.userAgent)
const device = r => getShortenedDevice(r.userAgent)
const ip = r => r.ip

export const columns = {
  recId: ['id', '...ABCD', recId, {title: 'ID'}],
  dateTime: [
    ['time', '00:00:00.000', dateTime],
    ['date', '01/12 12:34', dateTime],
  ],
  userId: ['uid', 'c83rtzno9xizv4l6fetuhbAb', userId, {title: 'UID'}],
  userIdShort: ['uid', '0000...', userIdShort, {title: 'UID'}],
  browser: ['browser', 'Mobile Safari 16.6', browser],
  browserDevice: ['browser_device', 'Chrome 122, Win11', browserDevice, {title: 'Browser / Device'}],
  device: ['device', 'Apple iPhone', device],
  deviceStretch: ['device', '<->', deviceFull],
  ip: ['ip', '255.255.255.255', ip],
  ipShort: ['ip', '255.255.255', ip],
}

export const journalColumns = (() => {
  const {recId, dateTime, userIdShort, browserDevice} = columns
  return {
    mobile: [dateTime, userIdShort],
    desktop: [recId, dateTime, userIdShort, browserDevice]
  }
})()

export function withCell(cell, col) {
  return col.toSpliced(2, 1, cell)
}

function cutBrowserVersion(browser) {
  return trimSuffix('.0.0.0', browser?.version)
}

function getBrowser(userAgent) {
  const browser = userAgent?.browser
  if (browser) {
    const version = cutBrowserVersion(browser)
    return `${browser.name} ${version}`
  }
}

function getShortenedBrowser(userAgent) {
  if (userAgent?.browser) {
    const browser = userAgent.browser
    const browserName = b => {
      if (b.startsWith('Mobile ')) {
        return b.replace('Mobile', 'Mob.')
      }
      return b
    }
    const version = cutBrowserVersion(browser)
    return `${browserName(browser.name)} ${version}`
  }
}

function getDevice(userAgent) {
  if (userAgent?.device) {
    return `${userAgent.device.vendor} ${userAgent.device.model}`
  }
  else if (userAgent?.os) {
    return `${userAgent.os.name} ${userAgent.os.version}`
  }
}

function getShortenedDevice(userAgent) {
  if (userAgent?.device) {
    const device = `${userAgent.device.vendor} ${userAgent.device.model}`
    return trimPrefix('Apple ', device)
  }
  else if (userAgent?.os) {
    const osName = `${userAgent.os.name} ${userAgent.os.version}`
    if (osName.startsWith('Windows ')) {
      return osName.replace('Windows ', 'Win')
    }
    return osName
  }
}

function formatDateTime(isoDate, withDate) {
  if (withDate) {
    const mm = isoDate.substring(5, 7)
    const dd = isoDate.substring(8, 10)
    const time = isoDate.substring(11, 16)
    return `${dd}/${mm} ${time}`
  }
  else {
    return isoDate.substring(11)
  }
}