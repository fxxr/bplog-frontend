import {useTranslation} from 'react-i18next'
import {useLocale, useSetLocale} from '../app/store.js'
import {getSupportedLocales} from '../app/locales.js'
import {useComboBox} from '../app/fields.js'
import ComboBox from '../components/ComboBox.js'
import React from 'react'
import AdditionalParametersSection from './AdditionalParametersSection.js'
import {cls, createContainer} from '../app/utils.js'
import MeasurementSeriesSection from './MeasurementSeriesSection.js'
import {Label} from '../components/Label.js'

const Form = createContainer('form')


const SettingsPanel = () => {
  const {t} = useTranslation()
  const locale = useLocale()
  const setLocale = useSetLocale()
  const languages = Object.values(getSupportedLocales())
  const language = useComboBox('language', languages, locale, setLocale, l => l.code, l => l.title)
  const noLang = languages.length === 1

  return <Form className={cls('settings-form', {noLang})}>
    {!noLang ? <>
      <Label field="language">{t('language')}</Label>
      <ComboBox {...language} style={{marginBottom: '30px'}}/>
      </> : null
    }
    <AdditionalParametersSection/>
    <MeasurementSeriesSection/>
  </Form>
}

export default SettingsPanel