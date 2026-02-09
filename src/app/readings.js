import {
  collapseSeries,
  createReading,
  deleteReading,
  getJournalReadings,
  getReadings,
  getYears,
  updateReading
} from '../services/readings'
import {useMutation, useQuery as useReactQuery, useQueryClient} from '@tanstack/react-query'
import {getHeatmap} from '../services/heatmap'
import {useCallback, useEffect, useState} from 'react'
import {LocalDate} from '@js-joda/core'
import {getRollingDays, getYearMonth, toIsoDate, toJsDate, useBarChartDays, useLineChartDays} from './dates'
import {useIsDemoMode, useScale, useSeriesReducer, useSetAdding, useSetNoData} from './store.js'
import {getDemoData, modifyDemoData} from './demo.js'
import {exclude, isStr} from './utils.js'
import {findScaleColor} from './scales.js'
import {compareReadingsByDate} from './reading.js'

function useQuery({queryKey, queryFn: queryFunc}) {
  const scale = useScale()
  const isDemo = useIsDemoMode()
  const fullQueryKey = isDemo ? [...queryKey, 'demo'] : queryKey
  const queryFn = isDemo ? () => getDemoData(queryKey, scale) : queryFunc
  const query = useReactQuery({queryKey: fullQueryKey, queryFn})
  return isDemo ? {data: queryFn()} : query
}

export function useReadingsLoader(year) {
  const seriesReducer = useSeriesReducer()
  const queryKey = getReadingsYearKey(year)
  const {data, isPending: isLoading, error, ...loadingParams} = useQuery({
    queryKey,
    queryFn: () => getJournalReadings(year)
  })
  const rows = collapseSeries(data?.rows, seriesReducer)?.map(convertToJsDate)
  const fadingRows = data?.fadingRows
  return {rows, fadingRows, isLoading, loadError: error, ...loadingParams}
}

export function useReadingsSaver() {
  const setAdd = useSetAdding()
  const setNoData = useSetNoData()
  const [unsaved, setUnsaved] = useState()
  const [saveError, setSaveError] = useState(null)
  const handleCreateError = (error, newReading) => {
    setSaveError(error)
    setUnsaved(newReading)
    setAdd(true)
  }
  const handleModError = (error, reading) => {
    setSaveError(error)
    setUnsaved(reading)
  }
  const readingAdded = (reading, updater) => {
    setNoData(false)
    lowlightUpdatedReading(reading, updater)
  }

  const addMutation = useReadingMutation(createReading, insertNewReading, handleCreateError, readingAdded)
  const updMutation = useReadingMutation(updateReading, replaceReading, handleModError, lowlightUpdatedReading)
  const delMutation = useReadingMutation(deleteReading, excludeReading, handleModError)

  const saveNew = async newReading => {
    const ctime = () => Date.now()
    const reading = Object.hasOwn(newReading, 'id') ? newReading : {id: ctime(), ...newReading}
    addMutation.mutate(reading)
  }

  const saveEdited = async action => {
    switch (action.op) {
      case 'put':
        await updMutation.mutate(action.updatedReading)
        break
      case 'delete':
        await delMutation.mutate(action.readingToRemove)
        break
    }
  }

  return {saveNew, saveEdited, saveError, setSaveError, unsaved, setUnsaved}
}

/**
 * @param {LocalDate} start
 * @param {LocalDate} end
 * @param {string} consumer of data
 * @returns {Object}
 * */
export function useReadingsData(start, end, consumer) {
  const seriesReducer = useSeriesReducer()
  const queryKey = getReadingsIntervalKey(start, end)
  const {data, ...params} = useQuery({
    queryKey,
    queryFn: () => getReadings(start, end, consumer),
  })
  const rows = collapseSeries(data?.rows, seriesReducer)?.map(convertToJsDate)
  return {data: {...data, rows, count: rows?.length ?? 0}, ...params}
}

export function useReadingMutation(mutation, modifyReadings, errorHandler, onSuccess) {
  const queryClient = useQueryClient()
  const barChartDays = useBarChartDays()
  const lineChartDays = useLineChartDays()
  const isDemo = useIsDemoMode()

  const readingMutation = useMutation({
    mutationFn: (reading) => mutation(reading, queryClient),
    onMutate: async (reading) => {
      const [date, prevDate] = [reading.date, reading._prev_date ?? reading.date]
      const [year, prevYear] = [getYear(reading.date), getYear(prevDate)]
      const [queryKey, prevQueryKey] = [date, prevDate].map(getReadingQueryKeyOnDate)
      const prevData = queryClient.getQueryData(queryKey)
      await queryClient.cancelQueries({queryKey})
      if (year === prevYear) {
        queryClient.setQueryData(queryKey, withData(modifyReadings(reading)))
      }
      else {
        await queryClient.cancelQueries({queryKey: prevQueryKey})
        queryClient.setQueryData(prevQueryKey, withData(excludeReading(reading)))
        queryClient.setQueryData(queryKey, withData(includeReading(reading)))
      }
      return {prevData, prevQueryKey}
    },
    onError: (err, reading, context) => {
      console.log('ERROR: ' + err?.message)
      if (context) {
        queryClient.setQueryData(context.queryKey, context.prevData)
      }
      errorHandler(err || {message: 'Save error'}, reading)
    },
    onSuccess: (_data, reading) => {
      const queryKey = getReadingQueryKeyOnDate(reading._prev_date ?? reading.date)
      if (onSuccess) {
        const updater = mapper => {
          const data = queryClient.getQueryData(queryKey)
          if (data && data.rows) {
            const updatedReadings = data.rows.map(mapper)
            queryClient.setQueryData(queryKey, {...data, rows: updatedReadings})
          }
        }
        onSuccess(reading, updater)
      }
      const heatmapQueryKey = getHeatmapQueryKey(reading)
      const barChartQuery = getChartQueryKey(barChartDays)
      const lineChartQuery = getChartQueryKey(lineChartDays)
      queryClient.invalidateQueries({queryKey})
      queryClient.invalidateQueries({queryKey: heatmapQueryKey})
      queryClient.invalidateQueries({queryKey: barChartQuery})
      queryClient.invalidateQueries({queryKey: lineChartQuery})
      if (getYear(reading.date) < getYear(LocalDate.now())) {
        queryClient.invalidateQueries({queryKey: ['years']})
      }
    }
  })

  if (isDemo) {
    return {
      mutate: reading => {
        modifyDemoData(modifyReadings(reading), reading.date.year())
        const lowlightUpdater = mapper => {
          modifyDemoData(rows => rows.map(mapper), reading.date.year())
        }
        lowlightUpdatedReading(reading, lowlightUpdater)
      }
    }
  }
  return readingMutation
}

export function useYears() {
  const queryKey = ['years']
  const queryFn = getYears
  const {data: years, error: loadError, ...params} = useQuery({queryKey, queryFn})
  return {years: ensureCurrentYear(years), loadError, ...params}
}

export function useHeatmap(year) {
  const queryKey = ['heatmap', year]
  const {data: heatmap, ...params} = useQuery({
    queryKey,
    queryFn: () => getHeatmap(keyToPath(queryKey))
  })
  return {heatmap, ...params}
}


export function useCurrentYearMonth() {
  const now = LocalDate.now()
  const today = [now.year(), now.monthValue()]
  const [yearMonth, setYearMonth] = useState(today)
  return [yearMonth, setYearMonth]
}

export function keyToPath(key) {
  return '/' + key.join('/')
}

function getHeatmapQueryKey(reading) {
  const [year] = getYearMonth(reading.date)
  return ['heatmap', year]
}

function getReadingQueryKeyOnDate(date) {
  return getReadingsYearKey(getYear(date))
}

function getReadingsYearKey(year) {
  return ['readings', year]
}

function getYear(date) {
  const [year] = getYearMonth(date)
  return year
}

function getReadingsIntervalKey(from, till) {
  const convert = date => isStr(date) ? date : toIsoDate(date)
  return ['readings', convert(from), convert(till)]
}

function getChartQueryKey(rollingDays) {
  const [start, end] = getRollingDays(rollingDays)
  return getReadingsIntervalKey(start, end)
}

export function useReadingNavigation() {
  const [currentYearMonth, setCurrentYearMonth] = useCurrentYearMonth()
  const [currentYear, currentMonth] = currentYearMonth
  const {years, ...yearsLoading} = useYears()
  const {heatmap} = useHeatmap(currentYear)

  useEffect(() => {
    if (typeof currentMonth === 'undefined' && Boolean(heatmap)) {
      setCurrentYearMonth([currentYear, (heatmap.findIndex(Boolean) + 1) || 1])
    }
  }, [currentMonth, heatmap])


  function selectYearMonth({year, month}) {
    const today = new Date()
    const currentYear = today.getFullYear()
    const y = year || currentYear
    const m = month || (y === currentYear ? today.getMonth() + 1 : 1)
    setCurrentYearMonth([y, m])
  }

  function scrollPos() {
    const now = new Date()
    const isScrollToEnd = currentYear === now.getFullYear() && currentMonth === now.getMonth() + 1
    return isScrollToEnd ? 'end' : currentMonth
  }

  const select = useCallback(selectYearMonth, [currentYear])

  const navData = {
    years,
    selectedYear: currentYear,
    selectedMonth: currentMonth,
    heatmap,
    select,
    ...yearsLoading
  }

  return {currentYear, navData, scrollPos}
}

export function lowlightUpdatedReading(reading, updater) {
  const timer = setTimeout(() => {
    const mapper = r => r.id === reading.id ? exclude('justUpdated', r) : r
    updater(mapper)
  }, 3000)
  return () => clearTimeout(timer)
}

export function getHighlighting(sys, dia, pulse, scale) {
  const sysColor = scale && findScaleColor('sys', sys, scale)
  const diaColor = scale && findScaleColor('dia', dia, scale)
  const pulseColor = pulse > 100 && '#ffb166'
  return {sys: sysColor, dia: diaColor, pulse: pulseColor}
}

 function ensureCurrentYear(years) {
  const today = new Date()
  const currentYear = today.getFullYear()
  if (!years) {
    return [currentYear]
  }
  else if (years.includes(currentYear)) {
    return years
  }
  else {
    return [currentYear, ...years]
  }
}

function withData(readingsHandler) {
  return data => ({...data, rows: readingsHandler(data?.rows)})
}

function includeReading(newReading) {
  return rows => rows ? [...rows, newReading] : undefined
}

function excludeReading(reading) {
  return rows => rows.filter(r => r.id !== reading.id)
}

function justUpdated(reading) {
  return {...reading, justUpdated: true}
}

function insertNewReading(newReading) {
  return rows => {
    if (!rows || rows.length === 0) {
      return [newReading]
    }
    else {
      const last = rows[rows.length - 1]
      if (compareReadingsByDate(newReading, last) > 0) {
        return [...rows, justUpdated(newReading)]
      }
      else {
        return [...rows, justUpdated(newReading)].toSorted(compareReadingsByDate)
      }
    }
  }
}

function replaceReading(newReading) {
  return rows => rows.map(r => r.id === newReading.id ? justUpdated(newReading) : r)
}

function convertToJsDate(r) {
  return {jsDate: toJsDate(r.date, r.time), ...r}
}