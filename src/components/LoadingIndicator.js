import {PulseLoader} from 'react-spinners'
import {useEffect, useState} from 'react'

const LoadingIndicator = ({loading = true}) => {
  const [delayed, setDelayed] = useState(true)
  useEffect(() => {
    setTimeout(() => setDelayed(false), 1000)
  }, [])
  return <PulseLoader loading={loading && !delayed} className="spinner" color="var(--blue5)"/>
}

export default LoadingIndicator