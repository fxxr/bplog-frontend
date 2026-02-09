import {useTranslation} from 'react-i18next'
import {DotsThreeVertical} from '@phosphor-icons/react'
import React from 'react'

const Or = () => {
  const {t} = useTranslation()
  return (
    <div className="or-block">
      <DotsThreeVertical size={16}/>
      <label>{t('or')}</label>
      <DotsThreeVertical size={16}/>
    </div>
  )
}

export default Or