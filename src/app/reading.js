import {LocalDate, LocalTime} from "@js-joda/core";
import {toIsoDate, toIsoTime} from "./dates";
import {ComparisonChain, include} from "./utils";

function inRange(number, range) {
  if (typeof number === 'number') {
    return number >= range[0] && number <= range[1]
  }
  return (typeof number === 'string')
    && number.match(/\d{2,3}/)
    && (Number(number) >= range[0]) && (Number(number) <= range[1])
}

export const SYS_RANGE  = [60, 250]
export const DIA_RANGE  = [40, 150]
export const PULSE_RANGE  = [30, 250]

export function isValidReading(sys, dia, pulse) {
  return inRange(sys, SYS_RANGE) 
    && inRange(dia, DIA_RANGE) 
    && inRange(pulse, PULSE_RANGE) 
}

export function deserializeDateAndTime(reading) {
  const localDate = LocalDate.parse(reading.date)
  const localTime = LocalTime.parse(reading.time)
  const _prev_date = reading._prev_date ? LocalDate.parse(reading._prev_date) : null
  return include({_prev_date}, {...reading, date: localDate, time: localTime})
}

export function serializeDateAndTime(reading) {
  let result = reading
  if (reading.date && reading.time) {
    result = {...reading, date: toIsoDate(reading.date), time: toIsoTime(reading.time)}
  }
  else if (reading.date) {
    result = {...reading, date: toIsoDate(reading.date)}
  }
  else if (reading.time) {
    result = {...reading, time: toIsoTime(reading.time)}
  }
  if (result._prev_date) {
    result = {...result, _prev_date: toIsoDate(result._prev_date)}
  }
  return result
}

export function compareReadingsByDate(a, b) {
  return new ComparisonChain()
    .compare(a.date, b.date)
    .compare(a.time, b.time)
    .getResult()
}

export function equalReadings(r1, r2) {
  function checkProperties(reading) {
    for (const field of Object.getOwnPropertyNames(reading)) {
      if (r1[field] !== r2[field]) {
        return false
      }
    }
    return true
  }
  return checkProperties(r1) && checkProperties(r2)
}