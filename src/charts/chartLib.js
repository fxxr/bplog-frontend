import * as echarts from 'echarts/core'
import {CanvasRenderer} from 'echarts/renderers'
import {LineChart, BarChart, ScatterChart, PieChart} from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  MarkAreaComponent,
  VisualMapComponent,
  TitleComponent,
  LegendComponent
} from 'echarts/components'

echarts.use([
  LineChart,
  BarChart,
  ScatterChart,
  PieChart,
  CanvasRenderer,
  GridComponent,
  TitleComponent,
  TooltipComponent,
  MarkAreaComponent,
  VisualMapComponent,
  LegendComponent
])

export default echarts