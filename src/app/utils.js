import {LocalDate, LocalTime} from '@js-joda/core'
import React, {Fragment} from 'react'

const MOBILE_BREAKPOINT = 480
const TABLET_BREAKPOINT = 1024

export class ComparisonChain {
  constructor() {
    this.result = 0
  }

  compare(a, b) {
    if (this.result === 0) {
      if (typeof a === 'number' && typeof b === 'number') {
        this.result = a - b
      }
      else if (typeof a === 'string' && typeof b === 'string') {
        this.result = this.compareStr(a, b)
      }
      else if (a instanceof LocalDate && b instanceof LocalDate) {
        this.result = a.compareTo(b)
      }
      else if (a instanceof LocalTime && b instanceof LocalTime) {
        this.result = a.compareTo(b)
      }
    }
    return this
  }

  compareStr(a, b) {
    if (a < b) {
      return -1
    }
    else if (a > b) {
      return 1
    }
    return 0
  }

  getResult() {
    return this.result
  }
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function createContainer(contClassName) {
  return ({className, children, ...props}) => (
    <div className={cls(contClassName, className)} {...props}>{children}</div>
  )
}

export function createInlineContainer(contClassName) {
  return ({className, children, ...props}) => (
    <span className={cls(contClassName, className)} {...props}>{children}</span>
  )
}

export function toKebabCase(str) {
  const caseMapper = (c, i) => {
    const lc = c.toLowerCase()
    return lc === c || i === 0 ? lc : '-' + lc
  }
  return [...str].map(caseMapper).join('')
}

export function toCamelCase(str) {
  return str.split('-').map((w, i) => i === 0 ? w : capitalizeWord(w)).join('')
}

function capitalizeWord(word) {
  if (word?.length > 0) {
    if (word.charAt(0) !== word.charAt(0).toUpperCase()) {
      return word.substring(0, 1).toUpperCase() + word.substring(1)
    }
  }
  return word
}

export function capitalize(str) {
  if (str?.includes(' ')) {
    return str.split(' ').map(capitalizeWord).join(' ')
  }
  return capitalizeWord(str)
}

export function clsName(...classes) {
  const className = cls(...classes)
  if (className) {
    return {className}
  }
  return {}
}

export function cls(...classes) {
  const clsMap = cls => {
    if (typeof cls === 'string') return [cls]
    if (typeof cls === 'object') {
      if (Array.isArray(cls)) return cls
      return Object.keys(cls).filter(c => Boolean(cls[c]))
    }
    return []
  }
  return classes.flatMap(clsMap).map(toKebabCase).join(' ')
}

export function isStr(value) {
  return typeof value === 'string'
}

export function isInt(value) {
  return typeof value === 'number' && Number.isInteger(value)
}

export function isArr(value) {
  return Array.isArray(value)
}

export function isObj(obj) {
  return typeof obj === 'object'
}

export function isFn(fn) {
  return typeof fn === 'function'
}

export function isEmpty(obj) {
  return Object.keys(obj).length === 0
}

export function nonEmpty(obj) {
  return !isEmpty(obj)
}

export function hasOwn(prop, obj) {
  return obj?.hasOwnProperty(prop)
}

function getFromWrap(wrap, elemFn) {
  if (isObj(wrap)) {
    const elems = elemFn(wrap)
    if (elems.length === 1) {
      return elems[0]
    }
    else {
      throw new Error('Wrap should be an object with exactly one own property')
    }
  }
  throw new Error('Wrap should be an object')
}

export function valOf(wrap) {
  return getFromWrap(wrap, Object.values)
}

export function nameOf(wrap) {
  return getFromWrap(wrap, Object.keys)
}

export function iff(arg, then, else_) {
  const validated = fn => {
    const func = valOf(fn)
    if (isFn(func)) {
      return func
    }
    throw new Error(`The "${nameOf(fn)}" argument must be a function`)
  }
  return Boolean(arg) ? validated({then})(arg) : (else_ ? validated({else_})() : undefined)
}

export function transformIf(cond, mapper, value) {
  return Boolean(cond) ? mapper(value) : value
}

export function getFirst(arr) {
  return iff(arr?.length > 0, () => arr[0])
}

export function getLast(arr) {
  return iff(arr?.length > 0, () => arr[arr.length - 1])
}


export function trimPrefix(prefix, str) {
  return isStr(str) && str.startsWith(prefix) ? str.substring(prefix.length) : str
}

export function trimSuffix(suffix, str) {
  return isStr(str) && str.endsWith(suffix) ? str.substring(0, str.length - suffix.length) : str
}

export function emptyToDefault(str, defaultValue) {
  return str === '' ? defaultValue : str
}

export function when(predicate, ...blocks) {
  if (predicate) {
    if (blocks.length === 1) {
      const block = blocks[0]
      if (typeof block === 'object') {
        const [key, element] = Object.entries(block)[0]
        return () => <Fragment key={key}>{element()}</Fragment>
      }
      else if (typeof block === 'function') {
        return block()
      }
      return block
    }
    return blocks.filter(Boolean).flatMap(block => block())
  }
  return null
}

export function nullToUndefined(value) {
  return value === null ? undefined : value
}

export function falseToUndefined(value) {
  return value === false ? undefined : value
}

export function join(sep, ...parts) {
  return parts.filter(p => Boolean(p)).map(p => isArr(p) ? join(sep, ...p) : p).join(sep)
}

export function include(item, arrOrObj) {
  if (Array.isArray(arrOrObj)) {
    const arr = arrOrObj
    if (arr.includes(item)) {
      return arr
    }
    return [...arr, item]
  }
  else {
    if (isObj(item)) {
      let res = {...arrOrObj}
      for (const [key, value] of Object.entries(item)) {
        if (value !== null && typeof value !== 'undefined') {
          res = {...res, [key]: value}
        }
      }
      return res
    }
    else {
      throw new Error('Item must be object')
    }
  }
}

export function extend(obj, props) {
  const values = Object.entries(props)
  if (values.length === 0) {
    return obj
  }
  else {
    let res = {...obj}
    for (const [key, value] of values) {
      if (value !== null && value !== undefined) {
        res = {...res, [key]: value}
      }
    }
    return res
  }
}

export function exclude(item, objOrArr) {
  if (Array.isArray(objOrArr)) {
    return objOrArr.filter(i => i !== item)
  }
  return (({[item]: _,...rest}) => ({...rest}))(objOrArr)
}

export function patch(obj, item) {
  if (isObj(item)) {
    const keys = Object.keys(item)
    if (keys.length === 1) {
      const key = keys[0]
      return typeof item[key] === 'undefined' ? exclude(key, obj) : {...obj, ...item}
    }
  }
  return obj
}

export function inject(cond, obj) {
  return cond ? obj : ({})
}

export function pick(keys, obj) {
  if (isObj(obj)) {
    const result = {}
    for (const key of keys) {
      if (hasOwn(key, obj)) {
        result[key] = obj[key]
      }
    }
    return result
  }
}

export function merge(values, obj) {
  const result = {...obj}
  for (const [key, value] of Object.entries(values)) {
    if (value || typeof value === 'boolean' || typeof value === 'string') {
      result[key] = value
    }
    else if (result[key]) {
      delete result[key]
    }
  }
  return result
}

// pSBC - Shade Blend Convert - Version 4.1 - 01/7/2021
// https://github.com/PimpTrizkit/PJs/blob/master/pSBC.js
export const pSBC=(p,c0,c1,l)=>{
  let r, g, b, P, f, t, h, m = Math.round, a = typeof (c1) == 'string';
  if (typeof (p) != "number" || p < -1 || p > 1 || typeof (c0) != 'string' || (c0[0] !== 'r' && c0[0] !== '#') || (c1 && !a)) {
    return null;
  }
  h = c0.length > 9, h = a ? c1.length > 9 ? true : c1 === "c" ? !h : false : h, f = pSBC.pSBCr(c0), P = p < 0, t = c1 && c1 !== "c" ? pSBC.pSBCr(c1) : P ?
    {r: 0, g: 0, b: 0, a: -1} :
    {r: 255, g: 255, b: 255, a: -1}, p = P ? p * -1 : p, P = 1 - p;
  if (!f || !t) {
    return null;
  }
  if (l) {
    r = m(P * f.r + p * t.r), g = m(P * f.g + p * t.g), b = m(P * f.b + p * t.b);
  }
  else {
    r = m((P * f.r ** 2 + p * t.r ** 2) ** 0.5), g = m((P * f.g ** 2 + p * t.g ** 2) ** 0.5), b = m((P * f.b ** 2 + p * t.b ** 2) ** 0.5);
  }
  a = f.a, t = t.a, f = a >= 0 || t >= 0, a = f ? a < 0 ? t : t < 0 ? a : a * P + t * p : 0;
  if (h) {
    return "rgb" + (f ? "a(" : "(") + r + "," + g + "," + b + (f ? "," + m(a * 1000) / 1000 : "") + ")";
  }
  else {
    return "#" + (4294967296 + r * 16777216 + g * 65536 + b * 256 + (f ? m(a * 255) : 0)).toString(16).slice(1, f ? undefined : -2)
  }
}

pSBC.pSBCr = (d) => {
  const i = parseInt;
  let n = d.length, x = {};
  if (n > 9) {
    const [r, g, b, a] = (d = d.split(','));
    n = d.length;
    if (n < 3 || n > 4) {
      return null;
    }
    x.r = i(r[3] === "a" ? r.slice(5) : r.slice(4)), x.g = i(g), x.b = i(b), x.a = a ? parseFloat(a) : -1
  }
  else {
    if (n === 8 || n === 6 || n < 4) {
      return null;
    }
    if (n < 6) {
      d = "#" + d[1] + d[1] + d[2] + d[2] + d[3] + d[3] + (n > 4 ? d[4] + d[4] : "");
    }
    d = i(d.slice(1), 16);
    if (n === 9 || n === 5) {
      x.r = d >> 24 & 255, x.g = d >> 16 & 255, x.b = d >> 8 & 255, x.a = Math.round((d & 255) / 0.255) / 1000;
    }
    else {
      x.r = d >> 16, x.g = d >> 8 & 255, x.b = d & 255, x.a = -1
    }
  }
  return x
}

export function isDevelopment() {
  return import.meta.env ? import.meta.env.DEV : false
}

export function isIos() {
  if (typeof window === `undefined` || typeof navigator === `undefined`) return false
  return new RegExp('iPhone|iPad', 'i').test(navigator.userAgent)
}

export function isMobile() {
  return window.innerWidth <= MOBILE_BREAKPOINT
}

export function isDesktop() {
  return window.innerWidth > TABLET_BREAKPOINT
}

export function detectDevice() {
  return isMobile() ? 'mobile' : (isDesktop() ? 'desktop' : 'tablet')
}

export const firefox = navigator.userAgent.toLowerCase().includes('firefox')

export const standalone = Boolean(window.navigator.standalone)

export function isStandalone() {
  return standalone
}

export function isStandaloneIos() {
  return isStandalone() && isIos()
}

export function isNonStandaloneIos() {
  return !isStandalone() && isIos()
}

export function log(labelOrObj, obj) {
  if (typeof labelOrObj === 'string') {
    const label = String(labelOrObj)
    const value = typeof obj === 'object' ? JSON.stringify(obj) : obj
    console.log(`${label}=${value}`)
  }
  else {
    const key = Object.keys(labelOrObj)[0]
    const label = key.toUpperCase()
    log(label, labelOrObj[key])
  }
}

export function appendIf(condition, str, suffix) {
  if (condition) {
    return str + suffix
  }
  return str
}

export function createParamLink(name, value) {
  return `${window.location.protocol}//${window.location.hostname}${isDevelopment() ? ':5173' : ''}?${name}=${value}`
}

export function decline(count, single, one, few, many) {
  const lastDigit = count % 10
  let name
  if (lastDigit === 1 && count !== 11) {
    name = count === 1 ? single : one
  }
  else if (lastDigit >= 2 && lastDigit <= 4 && (count < 12 || count > 21)) {
    name = few
  }
  else {
    name = many
  }
  return name
}

export function replace(rules, str) {
  return rules[str] ?? str
}

export function textWrap(text, width) {
  const words = text.split(' ')
  const lines = []
  let line = ''
  for (const word of words) {
    const newLine = line + ' ' + word
    if (newLine.length > width) {
      lines.push(line)
      line = word
    }
    else {
      line = newLine
    }
  }
  if (line) {
    lines.push(line)
  }
  return lines
}

export function linesToFragments(lines) {
  return lines.reduce((acc, line) => {
    const lineFragment = <Fragment key={line}>{line}</Fragment>
    if (acc.length > 0) {
      acc.push(<br key={line + '-br'}/>)
    }
    acc.push(lineFragment)
    return acc
  }, [])
}