import {useTranslation} from 'react-i18next'
import {Content, Header} from './screens.js'
import {ButtonBar} from '../components/ButtonBar.js'
import '../css/reports.css'
import {cls, when} from '../app/utils.js'
import {useDateInterval} from '../app/dates.js'
import LineChart from '../charts/LineChart.js'
import {useLocaleCode, useSetChartSection} from '../app/store.js'
import {useNavigate} from 'react-router-dom'
import ScatterChart from '../charts/ScatterChart.js'
import DateInterval from '../components/DateInterval.js'
import MeanChart from '../charts/MeanChart.js'
import PieChart from '../charts/PieChart.js'
import {useIsMobile} from '../app/hooks.js'
import {Menu, MenuItem} from '../components/menus.js'
import React from 'react'
import PulsePressureChart from '../charts/PulsePressureChart.js'
import {MobileContainer} from './MobileContainer.js'

const ChartScreen = ({section}) => {
  const {t} = useTranslation()
  const navigate = useNavigate()
  const locale = useLocaleCode()
  const isMobile = useIsMobile()
  const setChartSection = useSetChartSection()
  const small = isMobile && locale !== 'en'
  const dateInterval = useDateInterval()
  const [[start, end]] = dateInterval
  const setSection = section => () => {
    setChartSection(section)
    navigate(`/${section}`)
  }
  const whenSection = (sec, component) => when(sec === section, component)
  const line = () => <LineChart key="line" from={start} till={end}/>
  const mean = () => <MeanChart key="mean" from={start} till={end}/>
  const pulsePressure = () => <PulsePressureChart key="pp" from={start} till={end}/>
  const pie = () => <PieChart key="pie" from={start} till={end}/>
  const scatter = () => <ScatterChart key="scatter" from={start} till={end} hideLoading={true}/>

  return (
    <MobileContainer noMenuButton>
      <Header>
        <h2 className={cls({small})}>
          <Menu>
            {['chart', 'distribution', 'pp', 'mean'].map(s =>
              (<MenuItem key={s} selected={section === s} small={small} onClick={setSection(s)}>
                {t(s === 'chart' ? 'sysDia' : s)}
              </MenuItem>)
            )}
          </Menu>
        </h2>
        <DateInterval dateInterval={dateInterval}/>
      </Header>
      <Content>
        {whenSection('chart', line)}
        {whenSection('mean', mean)}
        {whenSection('pp', pulsePressure)}
        {when(section === 'distribution', pie, scatter)}
      </Content>
      <ButtonBar section="charts" isChart={true}/>
    </MobileContainer>
  )
}

export default ChartScreen