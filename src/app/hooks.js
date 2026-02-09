import {useCallback, useEffect, useRef, useState} from 'react'
import {detectDevice} from './utils.js'


export function useIsMobile() {
  const device = useDevice()
  return device === 'mobile'
}

export function useIsDesktop() {
  const device = useDevice()
  return device === 'desktop'
}

export function useDevice() {
  const [device, setDevice] = useState(detectDevice())

  useEffect(() => {
    const handlePageResized = () => setDevice(detectDevice())

    if (typeof window !== 'undefined') {
      window.addEventListener('resize', handlePageResized)
      window.addEventListener('orientationchange', handlePageResized)
      window.addEventListener('load', handlePageResized)
      window.addEventListener('reload', handlePageResized)
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('resize', handlePageResized)
        window.removeEventListener('orientationchange', handlePageResized)
        window.removeEventListener('load', handlePageResized)
        window.removeEventListener('reload', handlePageResized)
      }
    }
  }, [])

  return device
}

export function useDimensions() {
  const [dimensions, setDimensions] = useState({width: null, height: null})

  const prevObserver = useRef(null);

  const customRef = useCallback(node => {
    if (prevObserver.current) {
      prevObserver.current.disconnect()
      prevObserver.current = null
    }

    if (node?.nodeType === Node.ELEMENT_NODE) {
      const observer = new ResizeObserver(([entry]) => {
        if (entry && entry.borderBoxSize) {
          const {inlineSize: width, blockSize: height} =
            entry.borderBoxSize[0]

          setDimensions({width, height})
        }
      });

      observer.observe(node)
      prevObserver.current = observer
    }
  }, [])

  return [customRef, dimensions]
}