import {getJson, postJson, putJson, sendDelete} from './services'
import {compareReadingsByDate, deserializeDateAndTime, serializeDateAndTime} from '../app/reading'
import {toIsoDate} from '../app/dates.js'
import {ChronoUnit} from '@js-joda/core'
import {additionalParameters} from '../settings/additionalParameters.js'
import {include} from '../app/utils.js'

const SERIES_THRESHOLD = 30 // minutes


export async function getYears() {
    const years = await getJson('/years')
    return years.toSorted((a, b) => b - a)
}

export async function getJournalReadings(year) {
    const data = await getJson(`/readings?year=${year}&cons=readings`)
    const rows = data.rows.map(deserializeDateAndTime)
    rows.sort(compareReadingsByDate)
    return {...data, rows}
}

export async function getReadings(start, end, consumer) {
    const from = toIsoDate(start)
    const to = toIsoDate(end)
    const endpoint = `/readings?from=${from}&to=${to}` + (consumer ? `&cons=${consumer}` : '')
    return await getReadingsUsingEndpoint(endpoint)
}

async function getReadingsUsingEndpoint(endpoint) {
    const data = await getJson(endpoint)
    const rows = data.rows.map(deserializeDateAndTime)
    rows.sort(compareReadingsByDate)
    return {...data, rows}
}

export async function createReading(reading) {
    return await postJson('/readings', serializeDateAndTime(reading))
}

export async function updateReading(reading) {
    const updatedReading = await putJson(`/readings/${reading.id}`, serializeDateAndTime(reading))
    return deserializeDateAndTime(updatedReading)
}

export async function deleteReading(reading) {
    await sendDelete(`/readings/${reading.id}`)
}

function reduce(readings, reducer) {
    if (reducer === 'avg') {
        if (readings.length === 2 || readings.length === 3) {
            const avg = (a, b) => Math.round((a + b) / 2)
            const [r1, r2] = [readings[readings.length - 2], readings[readings.length - 1]]
            return [avg(r1.sys, r2.sys), avg(r1.dia, r2.dia), avg(r1.pulse, r2.pulse)]
        }
        else {
            const tail = readings.toSpliced(0, 1)
            const add = (a, b) => a + b
            const sum = v => tail.map(r => r[v]).reduce(add, 0)
            const avg = v => Math.round(sum(v) / (readings.length - 1))
            return [avg('sys'), avg('dia'), avg('pulse')]
        }
    }
    else {
        if (readings.length === 2) {
            const [r1, r2] = readings
            return [Math.min(r1.sys, r2.sys), Math.min(r1.dia, r2.dia), Math.min(r1.pulse, r2.pulse)]
        }
        else {
            const minReducer = (acc, r) => [Math.min(acc[0], r.sys), Math.min(acc[1], r.dia), Math.min(acc[2], r.pulse)]
            return readings.reduce(minReducer, [readings[0].sys, readings[0].dia, readings[0].pulse])
        }
    }
}

function seriesReducer(reducer) {
    return (acc, r) => {
        let collapsed
        if (acc.length > 0) {
            const last = acc[acc.length - 1]
            if (last.date.equals(r.date)) {
                if (Math.abs(last.time.until(r.time, ChronoUnit.MINUTES)) <= SERIES_THRESHOLD) {
                    const params = {}
                    for (const param of additionalParameters) {
                        if (r[param.name]) {
                            params[param.name] = r[param.name]
                        }
                        else if (!r[param.name] && last[param.name]) {
                            params[param.name] = last[param.name]
                        }
                    }
                    const series = [...(last.series ?? [last]), r]
                    const [sys, dia, pulse] = reduce(series, reducer)
                    collapsed = include(params, {...r, sys, dia, pulse, series})
                }
                else {
                    r.repeatedDate = true
                }
            }
        }
        if (collapsed) {
            acc[acc.length - 1] = collapsed
        }
        else {
            acc.push(r)
        }
        return acc
    }
}

export function collapseSeries(readings, reducer) {
    if (readings) {
        return readings.reduce(seriesReducer(reducer), [])
    }
}