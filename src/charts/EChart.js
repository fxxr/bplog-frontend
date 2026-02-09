import {useEffect, useRef} from 'react'

const EChart = ({option, echarts}) => {
  const chartRef = useRef(null);

  useEffect(() => {
    let chart
    if (chartRef.current !== null && echarts !== null) {
      chart = echarts.init(chartRef.current)
    }

    function resizeChart() {
      chart?.resize()
    }
    window.addEventListener("resize", resizeChart)

    return () => {
      chart?.dispose()
      window.removeEventListener("resize", resizeChart)
    }
  }, [chartRef, echarts])

  useEffect(() => {
    if (chartRef.current !== null && echarts !== null) {
      const chart = echarts.getInstanceByDom(chartRef.current)
      option && chart?.setOption(option)
    }
  }, [option, chartRef, echarts])

  return (
    <div ref={chartRef} style={{width: '100%', height: '100%'}}></div>
  )
}

export default EChart