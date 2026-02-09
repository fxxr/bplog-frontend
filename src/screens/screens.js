import {createContainer, createInlineContainer} from '../app/utils.js'
import {useTranslation} from 'react-i18next'

export const Header = createContainer('header')
export const Content = createContainer('content')
export const StatusMessage = createContainer('status-message')
export const NoData = createInlineContainer('no-data status-message')
export const ScreenCenter = createContainer('screen-center')

export const LoadingData = () => {
  const {t} = useTranslation()
  return <StatusMessage>{t('loadingData')}</StatusMessage>
}

export const DesktopContainer = createContainer('desktop-container')
export const DesktopLayout = createContainer('desktop-layout')
export const TabletContainer = createContainer('tablet-container')
export const TabletLayout = createContainer('tablet-layout')
export const ChartColumn = createContainer('chart-column')
export const ReadingsColumn = createContainer('readings-column')