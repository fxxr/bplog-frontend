import {getChart} from '../charts/charts.js'
import {cls, createContainer} from '../app/utils.js'
import {AmPmTable} from './AmPmTable.js'

const ChartColumn = createContainer('am-pm-charts')

const Preview = ({children}) => {
  return <div className={cls('desktop-layout')}>
    {children}
  </div>
}


export const AmPm = ({from, till, charts}) => {
  return <Preview>
    <AmPmTable from={from} till={till}/>
    <ChartColumn>
      {charts.map(chart => getChart(chart, from, till, true))}
    </ChartColumn>
  </Preview>
}