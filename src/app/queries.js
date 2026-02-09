import {getJson} from '../services/services.js'
import {keepPreviousData, useQuery} from '@tanstack/react-query'

export function makeUseData(coll) {
  const useData = offset => {
    const queryKey = [coll, offset]
    const url = `/${coll}` + searchParams({offset})
    const queryFn = () => getJson(url)
    const {data, isPending, error} = useQuery({queryKey, queryFn, placeholderData: keepPreviousData})
    return {data, isPending, error}
  }
  return {useData, ...useData(0)}
}

export function searchParams(params) {
  const attrs = Object.entries(params).
  filter(([_key, value]) => Boolean(value)).
  map(([key, value]) => `${key}=${value}`).
  join('&')
  return attrs.length === 0 ? '' : `?${attrs}`
}