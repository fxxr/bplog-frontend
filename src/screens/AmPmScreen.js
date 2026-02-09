import {Content, Header} from './screens.js'
import {ButtonBar} from '../components/ButtonBar.js'
import '../css/reports.css'
import {cls, createContainer, decline, when} from '../app/utils.js'
import {useDateInterval} from '../app/dates.js'
import DateInterval from '../components/DateInterval.js'
import {AM_PM, ExportingStatus, ExportTo, NameAge, ParamCheckBox, useReportConfFields} from '../reports/reports.js'
import {MobileContainer} from './MobileContainer.js'
import {useTranslation} from 'react-i18next'
import {useStatelessCheckBox} from '../app/fields.js'
import {useState} from 'react'
import {AmPmTableMobile} from '../reports/AmPmTableMobile.js'

const ReportsConf = createContainer('diary-am-pm-configuration-mobile')

const ChartToggle = ({toggled, toggle, selectedCount}) => {
  const {t} = useTranslation()
  const chartsKey = decline(selectedCount, 'chartsSingle', 'chartsOne', 'chartsFew', 'chartsMany')
  const meter = {'data-meter': t('add') + ' 10 ' + t('chartsMany')}
  return (<div className="chart-chooser-toggle-container metered" {...meter}>
    <span className={cls({toggled}, 'chart-chooser-toggle')} onClick={toggle}>
      {selectedCount === 0 ? t('addCharts') : null}
      {selectedCount > 0 ? <>{t('add')} {selectedCount} {t(chartsKey)}</> : null}
    </span>
  </div>)
}

const ChartChooser = ({charts}) => {
  const {t} = useTranslation()
  const [chartsExpanded, setChartsExpanded] = useState(false)
  const toggleChartsExpanded = () => setChartsExpanded(chartsExpanded => !chartsExpanded)
  const createCheckbox = c => {
    const checkbox = useStatelessCheckBox(c, charts.selected.includes(c), charts.toggle(c))
    return <ParamCheckBox key={c} param={`chart.${c}`} checkbox={checkbox} t={t}/>
  }
  const checks = ['line', 'pie', 'scatter', 'pp', 'mean'].map(createCheckbox)
  const basicCheckbox = useStatelessCheckBox('basic', charts.isBasic, charts.toggleBasic)
  const chartChooserChecks = () => (
    <div className="chart-chooser-checks">
      {checks}
    </div>
  )
  return <div className="mobile-chart-chooser">
    <div className="chart-chooser-header">
      <ChartToggle selectedCount={charts.selected.length} toggled={chartsExpanded} toggle={toggleChartsExpanded}/>
      <ParamCheckBox key="basic" param="basic" checkbox={basicCheckbox} t={t}/>
    </div>
    {when(chartsExpanded, chartChooserChecks)}
  </div>
}

export const AmPmScreen = () => {
  const reportConf = useReportConfFields()
  const dateInterval = useDateInterval()
  const [[start, end]] = dateInterval

  return (
    <MobileContainer>
      <Header>
        <DateInterval dateInterval={dateInterval}/>
        <ReportsConf key="reports-conf">
          <ChartChooser charts={reportConf.charts}/>
          <NameAge {...reportConf}/>
          <ExportTo reportType={AM_PM} dateInterval={[start, end]} {...reportConf}/>
          <ExportingStatus/>
        </ReportsConf>
      </Header>
      <Content>
        <AmPmTableMobile from={start} till={end}/>
      </Content>
      <ButtonBar section="export"/>
    </MobileContainer>
  )
}