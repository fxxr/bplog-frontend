import {Fragment} from 'react'
import {useReadingsData} from '../app/readings.js'
import {useTranslation} from 'react-i18next'
import {cls, createContainer, when} from '../app/utils.js'
import {additionalParameters} from '../settings/additionalParameters.js'
import ActionButton from '../components/ActionButton.js'
import {Printer} from '@phosphor-icons/react'
import {useAppState, useStartPrinting} from '../app/store.js'
import {SimpleTable} from './tables.js'
import {getChart} from '../charts/charts.js'
import {ExportingStatus, ExportTo, NameAge, SIMPLE} from './reports.js'
import LoadedList from '../components/LoadedList.js'


export const ExportButtonBar = ({dateInterval, fields, reportType}) => {
  const {t} = useTranslation()
  const {name, age, params, charts} = fields
  const appState = useAppState()
  const startPrinting = useStartPrinting()
  const runPrinting = () => startPrinting({dateInterval, params, charts})
  const isExporting = appState === 'exporting'
  const csvEnabled = reportType === SIMPLE

  return <div className="export-button-bar">
    <NameAge {...{name, age}}/>
    <ExportTo {...{name, age, dateInterval, params, charts, reportType, csvEnabled}}/>
    <ExportingStatus/>
    <ActionButton onClick={runPrinting} className="print-button" disabled={isExporting}>
      <Printer size={18}/>{t('print')}
    </ActionButton>
  </div>
}

export const ReportPreview = ({children, withCharts}) => {
  return <div className={cls('readings-report-preview', {withCharts})}>
    {children}
  </div>
}

const ChartColumn = createContainer('readings-report-charts')

const ExportPanel = ({from, till, params, charts}) => {
  const loader = useReadingsData(from, till, 'export-preview')
  const selectedParams = additionalParameters.filter(p => params.includes(p.name))
  const chartColumn = () => (
    <ChartColumn key={params.length}>
      {charts.map(chart => getChart(chart, from, till, true))}
    </ChartColumn>
  )

  const table = () => <SimpleTable rows={loader?.data?.rows} params={selectedParams}/>
  return <ReportPreview withCharts={charts.length > 0 && selectedParams.length < 3}>
    <LoadedList loader={loader} component={table} Container={Fragment}/>
    {when(charts.length > 0, chartColumn)}
  </ReportPreview>
}

export default ExportPanel