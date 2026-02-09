export const arms = ['left', 'right']
export const feelings = ['bad', 'normal', 'good']
export const positions = ['seating', 'horizontal', 'standing']

const arm = {name: 'arm', values: arms}
const feeling = {name: 'feeling', values: feelings}
const position = {name: 'position', values: positions}
const irregularHeartbeat = {name: 'irregularHeartbeat', type: 'flag'}
const medication = {name: 'medication', type: 'flag'}
const notes = {name: 'notes', type: 'text'}

export const additionalParameters = [
  arm,
  position,
  feeling,
  irregularHeartbeat,
  medication,
  notes
]

export function getActiveParams(settings, values) {
  if (!settings && !values) {
    return []
  }
  return additionalParameters.filter(p => Boolean(settings?.[p.name]) || Boolean(values?.[p.name]))
}

export function getParamDisplayValue(param, value, t) {
  if (value === true) {
    return '•'
  }
  else if (param.name === 'notes') {
    return value
  }
  else if (value) {
    return t(`${param.name}.${value}`)
  }
}