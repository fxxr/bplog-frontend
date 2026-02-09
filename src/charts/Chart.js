import {useTranslation} from 'react-i18next'
import {useLocaleCode, useScale} from '../app/store.js'
import {useReadingsData} from '../app/readings.js'
import {useEffect, useMemo, useState} from 'react'
import {NoData} from '../screens/screens.js'
import {ErrorMessage} from '../components/messages.js'
import {cls, when} from '../app/utils.js'
import {useIsMobile} from '../app/hooks.js'
import EChart from './EChart.js'
import LoadingIndicator from '../components/LoadingIndicator.js'


const Chart = ({chart: chartType, from, till, prepareData, className, isSmall, hideNoData, notifyAvailable}) => {
  const {t} = useTranslation()
  const locale = useLocaleCode()
  const scale = useScale()
  const isMobile = useIsMobile()
  const {data, isPending, error: loadError} = useReadingsData(from, till, `chart-${chartType}`)
  const [echarts, setEcharts] = useState(null)

  const isReady = echarts !== null
  const isLoaded = !loadError && !isPending
  const isEmpty = data?.rows && data?.rows.length === 0
  const nonEmpty = data?.rows && data?.rows.length > 0
  const option = useMemo(() => {
    if (data?.rows?.length > 0 && echarts) {
      return prepareData(data.rows, scale, locale, isSmall ?? isMobile, false, t, echarts)
    }
  }, [data, locale, scale, echarts])

  useEffect(() => {
    async function loadEChartsModule() {
      const echartsModule = await import('./chartLib.js')
      notifyAvailable?.()
      setEcharts(echartsModule.default)
    }

    loadEChartsModule()
  }, [])


  const error = () => <ErrorMessage>{loadError?.message}</ErrorMessage>
  const noData = () => <NoData>{t('noData')}</NoData>
  const loader = () => <LoadingIndicator loading={isPending || !isReady && nonEmpty}/>
  const chart = () => <EChart option={option} echarts={echarts}/>
  const chartContainer = () => {
    return <div className={cls('chart-container', className)}>
      {when(isReady && isLoaded && nonEmpty, chart)}
      {loader()}
      {when(isLoaded && isEmpty && !hideNoData, noData)}
    </div>
  }

  return loadError ? error() : chartContainer()
}

export default Chart