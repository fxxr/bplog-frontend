import {useTranslation} from 'react-i18next'

export const CloseDialogButton = ({onClick}) => {
  const {t} = useTranslation()
  return <button className="close-dialog-button button" onClick={onClick}>
    {t('close')}
  </button>
}
