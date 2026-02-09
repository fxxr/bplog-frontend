import React, {forwardRef, useLayoutEffect, useRef, useState} from 'react'
import {LocalDate, LocalTime} from '@js-joda/core'

import {useDateField, useField, useTimeField} from '../app/fields'
import {DIA_RANGE, equalReadings, isValidReading, PULSE_RANGE, SYS_RANGE} from '../app/reading'
import {
  ButtonGroup,
  ButtonRow,
  CancelButton,
  DateRow, DeleteConfirmationRow,
  DiaInput,
  EditorContainer,
  EditorPanel,
  FieldBox,
  Fill,
  Header,
  InputRow,
  Label,
  PulseInput,
  SaveButton,
  Slash,
  Spacer,
  SysInput,
  ValidationError
} from '../app/editors.js'
import {CloseButton, DeleteButton} from '../components/buttons'
import ErrorBand from '../components/ErrorBand'
import {useTranslation} from 'react-i18next'
import {capitalize, clsName, createContainer, join, when} from '../app/utils.js'
import {useFieldValidator, useValidators, validateIntRange} from '../app/validations.js'
import {additionalParameters, getActiveParams} from '../settings/additionalParameters.js'
import {useSetHistoricalInput, useSettings} from '../app/store.js'
import ParamRow from './ParamRow.js'
import DateField from '../components/DateField.js'
import TimeField from '../components/TimeField.js'
import HistoricalInput from './HistoricalInput.js'
import {getNextDateTime, useHistoricalInput} from '../app/historicalInput.js'
import LinkButton from '../components/LinkButton.js'
import ActionButton from '../components/ActionButton.js'

const DateInputContainer = createContainer('date-input-container')

const moveToNext = (field, nextField, nextFieldRef, test) => (e) => {
  field.props.onChange(e)
  if (test(e.target.value, nextField.value)) {
    setTimeout(() => {
      nextFieldRef.current.focus()
    }, 0)
  }
}

const intFields = ['dia', 'sys', 'pulse']

function getData(fields, paramValues) {
  const result = {}
  for (const field of fields) {
    if (field.value) {
      if (intFields.includes(field.name)) {
        result[field.name] = Number(field.value)
      }
      else {
        result[field.name] = field.value
      }
    }
  }
  for (const p of additionalParameters) {
    if (paramValues[p.name]) {
      result[p.name] = paramValues[p.name]
    }
  }
  return result
}

function isInRange(value, range) {
  const intValue = Number.parseInt(value)
  if (!isNaN(intValue)) {
    return intValue >= range[0] && intValue <= range[1]
  }
  return false
}

function shouldMoveToDia(value, nextValue) {
  return !nextValue && isInRange(value, SYS_RANGE)
}

function shouldMoveToPulse(value, nextValue) {
  return !nextValue && isInRange(value, DIA_RANGE)
}

const mainRows = 'auto 3px auto'
const paramRow = '10px auto'
const buttons = '20px auto'
const mainAreas = `
  'input input'
  ' .    .  '
  ' error error'
`
const paramArea = (param, allCheckboxes) => {
  const oneOfAllCheckboxes = param.type === 'flag' && allCheckboxes
  const labelArea = param.type === 'text' || oneOfAllCheckboxes ? param.name : `${param.name}-label`
  const fieldArea = oneOfAllCheckboxes ? ' . ' : param.name
  return `
    ' .    .  '
    '${labelArea} ${fieldArea}'
  `
}
const buttonArea = `
  ' .    .  '
  'buttons buttons'
`

function getLayoutStyle(params, isNew) {
  const allCheckboxes = params.every(p => p.type === 'flag' || p.type === 'text')
  const paramRows = params.map(() => paramRow).join(' ')
  const paramAreas = params.map(p => paramArea(p, allCheckboxes)).join(' ')
  return {
    gridTemplateRows: join(' ', mainRows, paramRows, when(!isNew, buttons)),
    gridTemplateAreas: join(' ', mainAreas, paramAreas, when(!isNew, buttonArea))
  }
}

function getParamValues(reading, paramSettings) {
  const result = {}
  if (reading) {
    for (const p of additionalParameters) {
      const value = reading[p.name]
      if (value) {
        result[p.name] = value
      }
    }
  }
  else {
    for (const p of getActiveParams(paramSettings, reading)) {
      const defaultName = `default${capitalize(p.name)}`
      const defaultValue = paramSettings[defaultName]
      if (defaultValue) {
        result[p.name] = defaultValue
      }
    }
  }
  return result
}


const ReadingEditor = forwardRef(({isNew, isInline, onDone, save, reading, error}, ref) => {
  const {t} = useTranslation()
  const interactive = !isNew
  const paramSettings = useSettings()?.params
  const params = getActiveParams(paramSettings, reading)
  const [paramValues, setParamValues] = useState(getParamValues(reading, paramSettings))
  const getErrorMessage = err => err ? err.message + (err.info ? `: ${err.info?.error}` : '') : ''
  const historicalInput = useHistoricalInput()
  const setHistoricalInput = useSetHistoricalInput()
  const currentDate = () => LocalDate.now()
  const currentTime = () => LocalTime.now().withSecond(0).withNano(0)
  const localDate = reading ? reading.date : (historicalInput.nextDateTime?.toLocalDate() || currentDate())
  const localTime = reading ? reading.time : (historicalInput.nextDateTime?.toLocalTime() || currentTime())
  const [deleteConfirmation, setDeleteConfirmation] = useState(false)

  const shortcuts = {
    onKeyDown: e => {
      switch (e.key) {
        case 'Enter':
          trySave()
          break
        case 'Escape':
          onClose()
          break
      }
    }
  }

  const onParamChanged = (param, newValue) => {
    setParamValues(values => ({...values, [param.name]: newValue}))
  }
  const onClose = () => {
    setHistoricalInput(null)
    onDone()
  }

  const sysInRange = validateIntRange(...SYS_RANGE)
  const diaInRange = validateIntRange(...DIA_RANGE)
  const pulseInRange = validateIntRange(...PULSE_RANGE)

  const sysValidator = useFieldValidator(interactive, sysInRange)
  const diaValidator = useFieldValidator(interactive, diaInRange)
  const pulseValidator = useFieldValidator(interactive, pulseInRange)
  const {validationErrors} = useValidators(sysValidator, diaValidator, pulseValidator)

  const date = useDateField("date", localDate)
  const time = useTimeField("time", localTime)

  const sys = useField('sys', reading && reading.sys, sysValidator)
  const dia = useField('dia', reading && reading.dia, diaValidator)
  const pulse = useField('pulse', reading && reading.pulse, pulseValidator)
  const fields = [date, time, sys, dia, pulse]

  const sysClass = clsName({error: sysValidator.errors.length > 0})
  const diaClass = clsName({error: diaValidator.errors.length > 0})
  const pulseClass = clsName({error: pulseValidator.errors.length > 0})

  const diaRef = useRef()
  const pulseRef = useRef()
  const moveToDia = {onChange: moveToNext(sys, dia, diaRef, shouldMoveToDia)}
  const moveToPulse = {onChange: moveToNext(dia, pulse, pulseRef, shouldMoveToPulse)}
  
  const sysProps = {...sys.props, ...sysClass, ...moveToDia, ...shortcuts}
  const diaProps = {...dia.props, ...diaClass, ...moveToPulse, ...shortcuts}
  const pulseProps = {...pulse.props, ...pulseClass, ...shortcuts}

  const isBeforeYesterday = () => date.value?.compareTo(LocalDate.now().minusDays(1)) < 0
  const isHistoricalInput = isNew && isBeforeYesterday()
  const isRunningHistoricalInput = Boolean(historicalInput.nextDateTime)

  useLayoutEffect(() => {
    if (!reading && isValidReading(sys.value, dia.value, pulse.value)) {
      saveReading()
    }
  })

  function trySave() {
    if (isValidReading(sys.value, dia.value, pulse.value)) {
      saveReading()
    }
  }

  function saveReading() {
    const data = getData(fields, paramValues)
    if (isNew) {
      save(data)
      if (historicalInput.isEnabled) {
        const nextDateTime = getNextDateTime(data.date, data.time, historicalInput)
        setHistoricalInput(nextDateTime ? {historicalInput, nextDateTime} : null)
      }
    }
    else {
      const updatedReading = {id: reading.id, ...data, _prev_date: reading.date}
      if (!equalReadings(updatedReading, reading)) {
        save({op: 'put', updatedReading})
      }
    }
    onDone()
  }

  function confirmDeleting() {
    setDeleteConfirmation(true)
  }

  function cancelDeleting() {
    setDeleteConfirmation(false)
  }

  function deleteReading() {
    save({op: 'delete', readingToRemove: reading})
    onDone()
  }

  function moveToNextHistoricalInput() {
    if (historicalInput.isEnabled) {
      const nextDateTime = getNextDateTime(date.value, time.value, historicalInput)
      setHistoricalInput(nextDateTime ? {historicalInput, nextDateTime} : null)
    }
    onDone()
  }

  const header = isNew ? t('newReading') : t('editingReading')
  const style = getLayoutStyle(params, isNew)
  const deleteButton = () => <DeleteButton size="14" title={t('remove')} onClick={confirmDeleting}/>
  const deleteConfirmationRow = () => <DeleteConfirmationRow>
    <span>{t('confirmRemoving')}:</span>
    <ActionButton small onClick={deleteReading}>{t('remove')}</ActionButton>
    <ActionButton small secondary onClick={cancelDeleting}>{t('cancel')}</ActionButton>
  </DeleteConfirmationRow>
  const skipDate = () => <LinkButton onClick={moveToNextHistoricalInput}>{t('skip')}</LinkButton>

  return <EditorPanel isNew={isNew} inline={isInline} ref={ref}>
    <Header>
      {header}
      {when(!isNew && !deleteConfirmation, deleteButton)}
      <Fill/>
      <CloseButton size="24" title={t('close')} onClick={onClose}/>
    </Header>
    {when(deleteConfirmation, deleteConfirmationRow)}
    <DateRow>
      <DateInputContainer><DateField {...date.stdProps}/></DateInputContainer>
      <TimeField {...time.stdProps}/>
      {when(isRunningHistoricalInput, skipDate)}
    </DateRow>
    {when(isHistoricalInput, () => <HistoricalInput date={date.value} time={time.value} historicalInput={historicalInput}/>)}
    <EditorContainer isNew={!reading} isInline={isInline} style={style} showError={Boolean(error)}>
    <InputRow>
      <FieldBox>
        <Label primary>{t('systolic')}</Label>
        <SysInput {...sysProps}/>
      </FieldBox>
      <FieldBox>
        <Label>&nbsp;</Label>
        <Slash>/</Slash>
      </FieldBox>
      <FieldBox>
        <Label primary>{t('diastolic')}</Label>
        <DiaInput ref={diaRef} {...diaProps}/>
      </FieldBox>
      <FieldBox><Label></Label><Spacer width="16"/></FieldBox>
      <FieldBox>
        <Label primary>{t('pulse')}</Label>
        <PulseInput ref={pulseRef} {...pulseProps}/>
      </FieldBox>
    </InputRow>

    <ValidationError errors={validationErrors}/>

    {params.map(p =>
      <ParamRow
        key={p.name}
        param={p}
        value={paramValues[p.name]}
        onChanged={onParamChanged}
        isNew={isNew}
        shortcuts={shortcuts}
      />
    )}

    {when(error, () => <ErrorBand>{getErrorMessage(error)}</ErrorBand>)}

    {reading ? (
      <ButtonRow>
        <ButtonGroup>
          <SaveButton onClick={saveReading}/>
          <CancelButton onClick={onDone}/>
        </ButtonGroup>
      </ButtonRow>
    ) : null}
    
  </EditorContainer>
  </EditorPanel>
})

export default ReadingEditor