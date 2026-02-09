import '../css/demo.css'
import {useTranslation} from 'react-i18next'
import ActionButton from '../components/ActionButton.js'
import {useNavigate} from 'react-router-dom'
import {useIsMobile} from '../app/hooks.js'
import {DesktopContainer} from './screens.js'
import {createContainer} from '../app/utils.js'
import {useDemoMode, useHideDemoStart, useLocale, useSetDemoSettings} from '../app/store.js'
import {useEffect, useState} from 'react'
import {prepareDemoData} from '../app/demo.js'
import {loadDefaultScale} from '../app/scales.js'
import {MobileContainer} from './MobileContainer.js'


const StartDemoButton = ({onClick}) => {
  const {t} = useTranslation()
  return <ActionButton enlarged onClick={onClick}>{t('startDemo')}</ActionButton>
}

const CancelButton = ({onClick}) => {
  const {t} = useTranslation()
  return <ActionButton enlarged secondary onClick={onClick}>{t('cancel')}</ActionButton>
}

const Container = ({children}) => {
  const isMobile = useIsMobile()
  return isMobile ?
    <MobileContainer noMenuButton={true}>{children}</MobileContainer> :
    <DesktopContainer>{children}</DesktopContainer>
}
const DemoStartContainer = createContainer('demo-start-screen')
const Centered = createContainer('centered')
const Preparing = createContainer('status-message')

const DemoStartScreen = () => {
  const {t} = useTranslation()
  const locale = useLocale()
  const navigate = useNavigate()
  const setDemoSettings = useSetDemoSettings()
  const {enterDemoMode} = useDemoMode()
  const hideDemoStart = useHideDemoStart()
  const [ready, setReady] = useState(false)
  const startDemo = () => {
    enterDemoMode()
    navigate('/')
  }
  const infoLines = t('demoInfo').split('\n')

  useEffect(() => {
    async function prepare() {
      const scale = await loadDefaultScale()
      const {settings} = await prepareDemoData(scale, locale, t)
      setDemoSettings(settings)
      setReady(true)
    }

    prepare()
  }, [])

  return <Container>
    <DemoStartContainer>
      <h1>{t('demoMode')}</h1>
      {infoLines.map((line, i) => <p key={i}>{line}</p>)}
      <Centered className="button-bar">
        {ready ?
          <><StartDemoButton onClick={startDemo}/><CancelButton onClick={hideDemoStart}/></> :
          <Preparing>{t('preparingDemoData')}</Preparing>
        }
      </Centered>
    </DemoStartContainer>
  </Container>
}

export default DemoStartScreen