import {toIsoDate} from '../app/dates.js'
import {useQuery} from '@tanstack/react-query'
import {getJson, getText} from './services.js'
import {LocalDate} from '@js-joda/core'

export const adminSections = ['dashboard', 'registrations', 'logins', 'visits', 'activity', 'errors', 'invoices', 'payments']

export function useErrors(dateInterval) {
  return useJournalRecords('errors', dateInterval)
}

export function useRegistrations(dateInterval) {
  return useJournalRecords('registrations', dateInterval)
}

export function useLogins(dateInterval) {
  return useJournalRecords('logins', dateInterval)
}

export function useVisits(dateInterval) {
  return useJournalRecords('visits', dateInterval)
}

export function useActivities(dateInterval) {
  return useJournalRecords('activities', dateInterval)
}

export function useJournalRecords(journal, dateInterval) {
  const useData = offset => useJournalOffsetRecords(journal, dateInterval, offset)
  return {useData, ...useData(0)}
}

function useJournalOffsetRecords(journal, dateInterval, offset) {
  const [from, to] = dateInterval.map(toIsoDate)
  const queryKey = [journal, from, to, offset]
  const offsetParam = offset > 0 ? `&offset=${offset}` : ''
  const {data, isPending, error, ...loadingParams} = useQuery({
    queryKey,
    queryFn: () => getJson(`/a/${journal}?from=${from}&to=${to}${offsetParam}`)
  })
  return {data, isPending, error, ...loadingParams}
}

export function useStackTrace(errorId, errorIsoDate) {
  const queryKey = ['stacks', errorIsoDate, errorId]
  return useQuery({
    queryKey,
    queryFn: () => getText(`/a/stacks/${errorIsoDate}/${errorId}`),
  })
}

export function useDashboardValues() {
  const isoDate = toIsoDate(LocalDate.now())
  const queryKey = ['dashboard', isoDate]
  return useQuery({
    queryKey,
    queryFn: () => getJson(`/a/dashboard`),
  })
}