import {useTranslation} from 'react-i18next'

const DemoBar = ({isDemo, exit}) => {
  const {t} = useTranslation()
  return isDemo ?
    <div className="demo-bar">
      <button style={{visibility: 'hidden'}} onClick={exit}>{t('exit')}</button>
      <span>{t('demoMode')}</span>
      <button onClick={exit}>{t('exit')}</button>
    </div> :
    null
}

export default DemoBar