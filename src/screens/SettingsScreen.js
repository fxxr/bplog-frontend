import {Content, Header} from './screens.js'
import {useTranslation} from 'react-i18next'
import {ButtonBar} from '../components/ButtonBar.js'
import React from 'react'
import SettingsPanel from '../settings/SettingsPanel.js'
import {ArrowsCounterClockwise} from '@phosphor-icons/react'
import {MobileContainer} from './MobileContainer.js'

const ReloadButton = () => {
  return <ArrowsCounterClockwise className="reload-button" onClick={() => window.location.reload(true)}/>
}

const SettingsScreen = () => {
  const {t} = useTranslation()

  return (
    <MobileContainer className="settings-screen">
      <Header>
        <h2>{t('settings')}</h2>
        <ReloadButton/>
      </Header>
      <Content>
        <SettingsPanel/>
      </Content>
      <ButtonBar section="settings"/>
    </MobileContainer>
  )
}

export default SettingsScreen