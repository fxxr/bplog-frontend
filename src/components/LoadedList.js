import {when} from '../app/utils.js'
import {StatusMessage, NoData} from '../screens/screens.js'
import {ErrorMessage} from './messages.js'
import {Fragment, useEffect, useState} from 'react'
import {useTranslation} from 'react-i18next'

const LoadedList = ({component, Container = Fragment, loader, isLoading: isPending, error: loadingError, isEmpty: isEmptyData, messages}) => {
  const {t} = useTranslation()
  const [initial, setInitial] = useState(true)

  const error = loadingError ?? loader?.error
  const isLoading = isPending ?? loader?.isPending
  const isEmpty = isEmptyData ?? loader?.data?.count === 0
  const isLoaded = !error && !isLoading

  useEffect(() => {
    if (isLoaded && !isEmpty) {
      setInitial(false)
    }
  }, [isLoaded, isEmpty])

  const loadingKey = messages?.loadingData ?? 'loadingData'
  const noDataKey = messages?.noData ?? 'noData'

  const loading = () => <StatusMessage>{t(loadingKey)}</StatusMessage>
  const noData = () => <Container><NoData>{t(noDataKey)}</NoData></Container>
  const errorMessage = () => <Container><ErrorMessage>{error?.message}</ErrorMessage></Container>
  const list = () => <Container>{component(loader?.data)}</Container>

  return <>
    {when(isLoading && initial, loading)}
    {when(error, errorMessage)}
    {when(isLoaded && isEmpty, noData)}
    {when(!isEmpty && (isLoaded || !initial), list)}
  </>
}

export default LoadedList