import {useInputCopy} from '../app/fields.js'
import TextButtonField from '../components/TextButtonField.js'
import {useTranslation} from 'react-i18next'
import {Copy} from '@phosphor-icons/react'
import {cls} from '../app/utils.js'

const CopyValueField = ({value, className}) => {
  const {t} = useTranslation()
  const {copy, inputRef} = useInputCopy(value)
  const classValue = cls('copy-value-field', className)
  const attrs = {buttonLabel: t('copy'), buttonIcon: Copy, onButtonClick: copy, className: classValue}
  return <TextButtonField {...attrs} value={value} readOnly ref={inputRef}/>
}

export default CopyValueField