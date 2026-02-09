import {useCallback, useState} from 'react'
import {t} from 'i18next'
import {isStr} from './utils.js'


export function useFieldValidator(interactive, ...validations) {
  const [errors, setErrors] = useState([])
  const [errorRevealed, setErrorRevealed] = useState(false)
  const validate = useCallback((value, field, focused) => {
    const errs = validations.flatMap(validation =>
      validation(value, field, interactive || errorRevealed, focused).map(error => ({error, focused}))
    )
    if (!(errs.length === 0 && errors.length === 0)) {
      setErrors(errs)
      setErrorRevealed(errs.length > 0)
    }
  }, [interactive, validations])

  return {validate, errors}
}

export function useValidators(...validators) {
  const errors = validators.flatMap(v => v.errors)
  return {errors, validationErrors: errors}
}

export function validateIntRange(min, max) {
  return (value, field, interactive, focused) => {
    const maybeInt = parseInt(value)
    if (!isNaN(maybeInt)) {
      const intValue = maybeInt
      if (intValue > max) {
        return [t(`err.${field}TooHigh`, {max})]
      }
      else if (intValue < min && (interactive || !focused)) {
        return [t(`err.${field}TooLow`, {min})]
      }
    }
    return []
  }
}

export function validateTextMaxLength(maxLength, t) {
  return (value, _field, _interactive, _focused) => {
    if (isStr(value)) {
      if (value.length > maxLength) {
        return [t(`err.textMaxLengthExceeded`, {maxLength})]
      }
    }
    return []
  }
}

export function validateNonEmptyText(t) {
  return (value, _field, _interactive, _focused) => {
    if (isStr(value)) {
      if (value.length === 0) {
        return [t(`err.fillTextField`)]
      }
    }
    return []
  }
}