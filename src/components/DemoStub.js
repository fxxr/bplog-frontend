import {useTranslation} from 'react-i18next'

const DemoStub = () => {
  const {t} = useTranslation()
  return <div className="demo-stub">{t('unavailableInDemoMode')}</div>
}

export default DemoStub