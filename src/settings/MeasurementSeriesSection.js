import {useRadios} from '../app/fields.js'
import {useSeriesReducer, useUpdateSettings} from '../app/store.js'
import React from 'react'
import {useTranslation} from 'react-i18next'
import RadioButton from '../components/RadioButton.js'
import {cls} from '../app/utils.js'
import {Label} from '../components/Label.js'


const Field = ({field, className, children}) => {
  return <div className={cls('field', `field-${field}`, className)} style={{gridArea: field}}>{children}</div>
}

const Title = () => {
  const {t} = useTranslation()
  return <h3 style={{gridArea: 'measurement-series'}}>{t('measurementsSeries')}</h3>
}

const SeriesReducer = ({value, updater}) => {
  const {t} = useTranslation()
  const reducerTypes = useRadios('series-reducer', ['min', 'avg'], value, updater)
  return <>
    <Label field="series-reducer">{t('seriesReducer')}</Label>
    <Field field="series-reducer">
      {reducerTypes.map(rt => <RadioButton {...rt}>{t(`seriesReducer.${rt.value}`)}</RadioButton>)}
    </Field>
  </>
}

const MeasurementSeriesSection = () => {
  const seriesReducer = useSeriesReducer()
  const updateSettings = useUpdateSettings()
  const updater = seriesReducer => updateSettings('seriesReducer', seriesReducer)
  return <>
    <Title/>
    <SeriesReducer value={seriesReducer} updater={updater}/>
  </>
}

export default MeasurementSeriesSection