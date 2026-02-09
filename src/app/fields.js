import {useRef, useState} from 'react'
import {LocalDate, LocalTime} from '@js-joda/core'
import {toIsoDate, toIsoTime} from './dates.js'
import {exclude, include} from './utils.js'

export function useFocused(onFocusChange) {
  const [focused, setFocused] = useState(false)
  const setAndFire = (focused) => () => {
    setFocused(focused)
    onFocusChange?.(focused)
  }
  const onFocus = setAndFire(true)
  const onBlur = setAndFire(false)
  return [focused, {onFocus, onBlur}]
}

export function useField(name, initValue, validator, onChanged) {
  const [value, setValue] = useState(initValue || '')
  const [focused, focusProps] = useFocused(onFocusChange)
  function onChange(e) {
    const newValue = e.target.value
    setValue(newValue)
    onChanged?.(newValue)
    validator?.validate(newValue, name, focused)
  }
  function onFocusChange(focused) {
    validator?.validate(value, name, focused)
  }
  return {props: {name, value, onChange, ...focusProps}, name, value, setValue}
}

function convertToLocalDate(value) {
  if (typeof value === 'string') {
    return LocalDate.parse(value)
  }
  return value
}

function convertToLocalTime(value) {
  if (typeof value === 'string') {
    if (value.length !== 0) {
      return LocalTime.parse(value)
    }
  }
  else {
    return value
  }
}

export function useDateField(name, initValue, onChanged) {
  const [value, setValue] = useState(initValue)
  const onChange = e => {
    const localDate = convertToLocalDate(e.target.value)
    setValue(localDate)
    onChanged?.(localDate)
  }
  const isoDate = value ? toIsoDate(value) : ''
  return {
    props: {name, value, onChange},
    stdProps: {name, value: isoDate, onChange},
    name, value, setValue
  }
}

export function useTimeField(name, initValue, onChanged) {
  const [value, setValue] = useState(initValue)
  const onChange = e => {
    const localTime = convertToLocalTime(e.target.value)
    if (localTime) {
      setValue(localTime)
      onChanged?.(localTime)
    }
  }
  const isoTime = value ? toIsoTime(value) : ''
  return {
    props: {name, value, onChange},
    stdProps: {name, value: isoTime, onChange},
    name, value, setValue
  }
}

export function useComboBox(field, items, initValue, onChanged, getId, getText) {
  const [value, setValue] = useState(initValue)
  const onChange = value => {
    setValue(value)
    onChanged(value)
  }
  return {field, value, items, onChange, getId, getText}
}

export function useCheckBox(field, initialValue, onChanged) {
  const [checked, setChecked] = useState(Boolean(initialValue))
  const onChange = () => {
    onChanged(!checked)
    setChecked(checked => !checked)
  }

  return {field, checked, onChange}
}

export function useStatelessCheckBox(field, checked, setChecked) {
  const onChange = () => setChecked(!checked)
  return {field, checked, onChange}
}

export function useRadios(field, values, checked, setChecked) {
  return values.map(value => {
    const radioField = `${field}-${value}`
    const onChecked = selected => {
      if (selected) {
        setChecked(value)
      }
    }
    return {key: radioField, field: radioField, value, checked: checked === value, onChecked}
  })
}

export function useSelectedFromArray(arr, basic = [], initialValue = []) {
  const [selected, setSelected] = useState(initialValue)
  const isAll = arr.length === selected.length
  const isBasic = basic.filter(item => selected.includes(item)).length === basic.length
  const toggle = item => isSelected => setSelected(selected => (isSelected ? include : exclude)(item, selected))
  const toggleAll = () => setSelected(isAll ? [] : arr)
  const toggleBasic = () => setSelected(isBasic ? [] : basic)
  return {selected, setSelected, toggle, isAll, toggleAll, isBasic, toggleBasic}
}

export function useInputCopy(loginCode) {
  const inputRef = useRef(null)
  const copy = () => {
    inputRef.current?.select()
    if (navigator.clipboard) {
      navigator.clipboard.writeText(loginCode)
    }
    else {
      document.execCommand('copy', false, loginCode)
    }
  }
  return {copy, inputRef}
}