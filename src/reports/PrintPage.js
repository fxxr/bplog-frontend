import {SimpleTable} from './tables.js'
import {getChart} from '../charts/charts.js'
import {createContainer} from '../app/utils.js'
import {useReadingsData} from '../app/readings.js'

const PrintLayout = createContainer('print-layout')

export const PrintPage = ({printingContext}) => {
  const ctx = printingContext
  const [from, till] = printingContext.dateInterval
  const {data, isPending, isError} = useReadingsData(from, till, 'print')
  if (!isError && !isPending) {
    return <PrintLayout>
      <SimpleTable rows={data?.rows} params={ctx.params}/>
      <div className="charts">{ctx.charts.map(chart => getChart(chart, from, till))}</div>
    </PrintLayout>
  }
  return null
}
