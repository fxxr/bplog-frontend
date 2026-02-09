function installArrayPolyfills() {
  'use strict'

  const arrayPrototype = Array.prototype

  function toIntegerOrInfinity(arg) {
    let n = Number(arg);
    if (Number.isNaN(n) || n === 0) {
      return 0
    }
    if (n === Number.POSITIVE_INFINITY) {
      return Number.POSITIVE_INFINITY
    }
    if (n === Number.NEGATIVE_INFINITY) {
      return Number.NEGATIVE_INFINITY
    }
    let i = Math.floor(Math.abs(n))
    if (n < 0) {
      i = -i
    }
    return i
  }

  function toObject(val) {
    if (val === null || val === undefined) {
      throw new TypeError(`${val} is not an object`)
    }
    return Object(val)
  }

  function lengthOfArrayLike(arr) {
    if (!(typeof arr === "object" && arr !== null)) {
      throw new TypeError()
    }
    let len = toIntegerOrInfinity(arr["length"])
    if (!Number.isFinite(len)) {
      len = 0
    }
    return Math.max(0, Math.min(len, Number.MAX_SAFE_INTEGER))
  }

  function transfer({ count, src, srcStart, srcStep = 1, target, targetStart, targetStep = srcStep }) {
    let from = srcStart
    let to = targetStart
    for (let i = 0; i < count; i++) {
      target[to] = src[from]
      from += srcStep
      to += targetStep
    }
  }

  defineArrayMethods({
    toReversed() {
      const o = toObject(this)
      const len = lengthOfArrayLike(o)
      const a = new Array(len)
      transfer({ src: o, srcStart: len - 1, srcStep: -1, target: a, targetStart: 0, targetStep: 1, count: len })
      return a
    },
  })

  defineArrayMethods({
    toSorted(compareFn) {
      if (compareFn !== void 0 && typeof compareFn !== "function") {
        throw new TypeError()
      }
      const o = toObject(this)
      const len = lengthOfArrayLike(o)
      const a = new Array(len)
      transfer({ src: o, srcStart: 0, target: a, targetStart: 0, count: len })
      arrayPrototype.sort.call(a, compareFn)
      return a
    },
  })

  function calculateSplice({start, len, deleteCount, values, argsCount}) {
    const relativeStart = toIntegerOrInfinity(start)
    let actualStart
    if (relativeStart === -Infinity) {
      actualStart = 0
    }
    else if (relativeStart < 0) {
      actualStart = Math.max(len + relativeStart, 0)
    }
    else {
      actualStart = Math.min(relativeStart, len)
    }
    const insertCount = values.length
    let actualDeleteCount
    if (/* start is not present */ argsCount === 0) {
      actualDeleteCount = 0
    }
    else if (/* deleteCount is not present */ argsCount === 1) {
      actualDeleteCount = len - actualStart
    }
    else {
      const dc = toIntegerOrInfinity(deleteCount)
      actualDeleteCount = Math.max(0, Math.min(dc, len - actualStart))
    }
    const newLen = len + insertCount - actualDeleteCount
    return {actualStart, newLen, actualDeleteCount}
  }

  function doSplice({ src, target, actualStart, actualDeleteCount, values, newLen }) {
    let i = 0
    while (i < actualStart) {
      target[i] = src[i]
      i++
    }
    for (const E of values) {
      target[i] = E
      i++
    }
    let r = actualStart + actualDeleteCount
    while (i < newLen) {
      target[i] = src[r]
      i++
      r++
    }
  }

  defineArrayMethods({
    toSpliced(start, deleteCount, ...values) {
      const o = toObject(this)
      const len = lengthOfArrayLike(o)
      const { actualStart, actualDeleteCount, newLen } = calculateSplice({ start, deleteCount, len, values, argsCount: arguments.length })
      if (newLen > Number.MAX_SAFE_INTEGER) {
        throw new TypeError()
      }
      const a = new Array(newLen)
      doSplice({ src: o, target: a, actualStart, actualDeleteCount, values, newLen })
      return a
    }
  })

  defineArrayMethods({
    with(index, value) {
      const o = toObject(this)
      const len = lengthOfArrayLike(o)
      const relativeIndex = toIntegerOrInfinity(index)
      const actualIndex = relativeIndex < 0 ? len + relativeIndex : relativeIndex
      if (actualIndex < 0 || actualIndex >= len) {
        throw new RangeError()
      }
      const a = new Array(len)
      for (let k = 0; k < len; k++) {
        a[k] = k === actualIndex ? value : o[k]
      }
      return a
    }
  })

  /** @type {(def: { [N in "with" | "toReversed" | "toSorted" | "toSpliced"]?: typeof Array.prototype[N] }) => void} */
  function defineArrayMethods(def) {
    defineMethods(arrayPrototype, def).forEach(name => {
      if (name !== 'with') { // 'with' is already a keyword
        arrayPrototype[Symbol.unscopables][name] = true
      }
    })
  }

  function defineMethods(obj, def) {
    return Object.entries(def).
      filter(([name, _method]) => {
        const hasMethod = obj.hasOwnProperty(name)
        return !hasMethod
      }).
      map(([name, method]) => {
        Object.defineProperty(obj, name, {
          value: method,
          enumerable: false,
          configurable: true,
          writable: true,
        })
        return name
      })
  }
}

export default function installPolyfills() {
  installArrayPolyfills()
}