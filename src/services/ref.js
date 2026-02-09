import {useQuery} from '@tanstack/react-query'
import {getText} from './services.js'
import {makeUseData} from '../app/queries.js'
import {appendIf} from '../app/utils.js'

export function useRefCode(refLabel, enabled) {
  const queryKey = ['ref', 'code', refLabel]
  const {data: refCode, isPending, error} = useQuery({
    queryKey,
    queryFn: () => getText(appendIf(refLabel, '/ref/code', `?label=${refLabel}`)),
    enabled
  })
  return {refCode, isPending, error}
}

export function useReferees() {
  return makeUseData('referees')
}