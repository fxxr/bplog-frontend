import {Content, Header} from './screens.js'
import {ButtonBar} from '../components/ButtonBar.js'
import '../css/reports.css'
import {createContainer} from '../app/utils.js'
import {useDateInterval} from '../app/dates.js'
import DateInterval from '../components/DateInterval.js'
import {
  ChartChooser,
  ExportingStatus,
  ExportTo,
  NameAge,
  ParamChooser,
  useReportConfFields
} from '../reports/reports.js'
import {MobileContainer} from './MobileContainer.js'

const ReportsConf = createContainer('reports-configuration-mobile')

const ParamsAndCharts = ({params, charts}) => {
  return <div className="params-and-charts">
    <ParamChooser params={params}/>
    <ChartChooser charts={charts}/>
  </div>
}

export const ExportScreen = () => {
  const reportConf = useReportConfFields()
  const dateInterval = useDateInterval()
  const [[start, end]] = dateInterval

  return (
    <MobileContainer>
      <Header>
        <DateInterval dateInterval={dateInterval}/>
      </Header>
      <Content>
        <ReportsConf key="reports-conf">
          <ParamsAndCharts params={reportConf.params} charts={reportConf.charts}/>
          <NameAge {...reportConf}/>
          <ExportTo dateInterval={[start, end]} {...reportConf} csvEnabled={true}/>
          <ExportingStatus/>
        </ReportsConf>
      </Content>
      <ButtonBar section="export"/>
    </MobileContainer>
  )
}