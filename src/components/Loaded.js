import {when} from '../app/utils.js'
import {StatusMessage} from '../screens/screens.js'
import {ErrorMessage} from './messages.js'
import {Fragment} from 'react'
import {useTranslation} from 'react-i18next'

export const Loaded = ({component, Container = Fragment, loader, isPending, error: loadingError, loadingMessageKey = 'loadingData', errorHandler}) => {
  const {t} = useTranslation()
  const error = loadingError ?? loader?.error
  const isLoading = isPending ?? loader?.isPending
  const isLoaded = !error && !isLoading

  const loading = () => loadingMessageKey ? <Container><StatusMessage>{t(loadingMessageKey)}</StatusMessage></Container> : null
  const errorMessage = () => {
    const customError = errorHandler ? errorHandler(error) : undefined
    return customError || <Container><ErrorMessage>{error?.message}</ErrorMessage></Container>
  }

  return <>
    {when(isLoading, loading)}
    {when(error, errorMessage)}
    {when(isLoaded, component)}
  </>
}