import {additionalParameters} from './additionalParameters.js'
import {useCheckBox, useField} from '../app/fields.js'
import {useSettings, useUpdateSettings} from '../app/store.js'
import CheckBox from '../components/CheckBox.js'
import React from 'react'
import {useTranslation} from 'react-i18next'
import LinkSelect, {createItems} from '../components/LinkSelect.js'
import {capitalize, cls, when} from '../app/utils.js'

const Title = () => {
  const {t} = useTranslation()
  return <h3 style={{gridArea: 'additional-parameters'}}>{t('additionalParameters')}</h3>
}

const Separator = () => <span style={{marginRight: 4}}>,</span>


const AdditionalParameter = ({param, settings, updateSettings}) => {
  const {t} = useTranslation()
  const name = param.name
  const defaultName = `default${capitalize(name)}`
  const isChecked = settings[name]
  const defaultField = useField(defaultName, settings[defaultName])
  const checkbox = useCheckBox(name, isChecked, checked => updateSettings(name, checked, true))
  const title = t(name)
  const labels = param.values?.map(value => t(`${name}.${value}`))
  const items = createItems(param.values, labels)
  const small = labels?.join('').length + title.length > 33
  const paramValues = () => <span className={cls('param-values-container', {small})}>
    <>(<LinkSelect
      {...defaultField.props}
      items={items}
      onChanged={newDefaultValue => updateSettings(defaultName, newDefaultValue)}
      className={cls('param-values', {small})}
      tooltip={t('selectAsDefaultValue')}
      Separator={Separator}
      disabled={!isChecked}
    />)</>
  </span>
  return <span className="additional-param-row" style={{gridArea: name}}>
    <CheckBox label={title} {...checkbox}/>
    {when(param.values, paramValues)}
  </span>
}

const AdditionalParametersSection = () => {
  const settings = useSettings()?.params || {}
  const updateSettings = useUpdateSettings('params')
  return <>
    <Title/>
    {additionalParameters.map(param =>
      <AdditionalParameter
        key={param.name}
        param={param}
        settings={settings}
        updateSettings={updateSettings}
      />
    )}
  </>
}

export default AdditionalParametersSection