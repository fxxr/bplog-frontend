import {useTranslation} from 'react-i18next'
import {useDateTimeFormatters} from '../app/dateFormat.js'
import {useScale} from '../app/store.js'
import {cls} from '../app/utils.js'
import {getHighlighting} from '../app/readings.js'
import {getParamDisplayValue} from '../settings/additionalParameters.js'

const Value = ({hl, children}) => {
  const style = hl ? {backgroundColor: hl} : {}
  return <span style={style}>{children}</span>
}

const Row = ({reading, formatters, params, scale, t}) => {
  const formattedDate = formatters.date.format(reading.date)
  const formattedTime = formatters.time.format(reading.time)
  const highlighting = getHighlighting(reading.sys, reading.dia, reading.pulse, scale)

  return (
    <tr>
      <td>{formattedDate}</td>
      <td>{formattedTime}</td>
      <td><Value hl={highlighting.sys}>{reading.sys}</Value></td>
      <td><Value hl={highlighting.dia}>{reading.dia}</Value></td>
      <td><Value hl={highlighting.pulse}>{reading.pulse}</Value></td>
      {params.map(p =>
        <td key={p.name} className={`param-${p.name}`}>{getParamDisplayValue(p, reading[p.name], t)}</td>
      )}
    </tr>
  )
}

export const SimpleTable = ({rows, params}) => {
  const {t} = useTranslation()
  const formatters = useDateTimeFormatters()
  const scale = useScale()
  return <table className={cls('readings-report-table', {amPmTime: formatters.time.isAmPm()})}>
    <thead>
    <tr>
      <th>{t('date')}</th>
      <th>{t('time')}</th>
      <th>SYS</th>
      <th>DIA</th>
      <th>{t('pulse')}</th>
      {params.map(p =>
        <th key={p.name}>{t(p.name)}</th>
      )}
    </tr>
    </thead>
    <tbody>
    {rows.map(r => <Row key={r.id} reading={r} formatters={formatters} params={params} scale={scale} t={t}/>)}
    </tbody>
  </table>
}