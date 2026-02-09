import {useTranslation} from 'react-i18next'
import ButtonSelect, {createItems} from '../components/ButtonSelect.js'
import {Label} from '../app/editors.js'
import {useCheckBox, useField} from '../app/fields.js'
import {cls, join} from '../app/utils.js'
import CheckBox from '../components/CheckBox.js'
import TextField from '../components/TextField.js'
import {useFieldValidator, validateTextMaxLength} from '../app/validations.js'

const Flag = ({name, title, value, onChanged}) => {
  const field = useCheckBox(name, value, onChanged)
  return <CheckBox label={title} {...field}/>
}

const Select = ({name, title, values, value, onChanged}) => {
  const {t} = useTranslation()
  const field = useField(name, value)
  const labels = values?.map(value => t(`${name}.${value}`))
  const items = createItems(values, labels)
  const small = join('', labels).length + title.length > 28
  return <>
    <Label field={name} className={cls({small})}>{title}</Label>
    <ButtonSelect {...field.props} items={items} className={cls({small})} onChanged={onChanged}/>
  </>
}

const Text = ({name, title, value, onChanged, isNew, ...props}) => {
  const {t} = useTranslation()
  const textMaxLengthValidation = validateTextMaxLength(100, t)
  const maxLengthValidator = useFieldValidator(!isNew, textMaxLengthValidation)
  const field = useField(name, value || '', maxLengthValidator, onChanged)
  return <TextField {...field.props} placeholder={title} {...props}/>
}

const ParamRow = ({param, value, onChanged, isNew, shortcuts}) => {
  const {t} = useTranslation()
  const name = param.name
  const title = t(name === 'notes' ? 'note' : name)
  const onParamChanged = newValue => onChanged(param, newValue)
  const compProps = {name, title, value, onChanged: onParamChanged, isNew}
  if (param.type === 'flag') {
    return <Flag {...compProps}/>
  }
  else if (param.type === 'text') {
    return <Text {...compProps} {...shortcuts}/>
  }
  return <Select {...compProps} values={param.values}/>
}

export default ParamRow