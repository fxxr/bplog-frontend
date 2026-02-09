import {cls, createContainer} from '../app/utils.js'
import CheckBox from '../components/CheckBox.js'
import TimeField from '../components/TimeField.js'
import {useTranslation} from 'react-i18next'
import {useCheckBox, useTimeField} from '../app/fields.js'
import {LocalTime} from '@js-joda/core'
import {formatDateAndTime} from '../app/dateFormat.js'
import {useLocaleCode} from '../app/store.js'
import {getNextDateTime} from '../app/historicalInput.js'


const Glue = () => <div></div>

const HistoricalInputInlay = createContainer('historical-input-inlay')

const InputTime = ({label, time, value, onChange}) => {
  const localTime = value || LocalTime.parse(time)
  const onToggle = checked => onChange(checked ? localTime : undefined)
  const onTimeChange = time => onChange(time)
  const cb = useCheckBox('', Boolean(value), onToggle)
  const enabled = cb.checked
  const timeField = useTimeField('time', localTime, onTimeChange)
  return <>
    <CheckBox label={label} {...cb}/>
    <TimeField {...timeField.stdProps} className={cls({enabled})} disabled={!enabled}/>
    <Glue/>
  </>
}

const HistoricalInput = ({date, time, historicalInput}) => {
  const {t} = useTranslation()
  const locale = useLocaleCode()
  const title = t('historicalInputAssistance')
  const desc = t('historicalInputDescription')
  const getValue = timeOfDay => historicalInput.times[timeOfDay]
  const onChange = timeOfDay => time => historicalInput.changeTime(timeOfDay, time)
  const nextDateTime = getNextDateTime(date, time, historicalInput)
  const formattedNextDateTime = formatDateAndTime(nextDateTime, locale)?.join(' ')
  const nextInfo = historicalInput.isEnabled && nextDateTime ? t('nextHistoricalDateTime') : ''

  return <HistoricalInputInlay>
    <h2 className={cls({small: locale === 'ru'})}>{title}</h2>
    <div className="desc">{desc}</div>
    <InputTime label={t('inTheMorning')} time="08:00" value={getValue('morning')} onChange={onChange('morning')}/>
    <InputTime label={t('inTheAfternoon')} time="15:00" value={getValue('afternoon')} onChange={onChange('afternoon')}/>
    <InputTime label={t('atNight')} time="22:00" value={getValue('evening')} onChange={onChange('evening')}/>
    <div className={cls('next', {hidden: !nextInfo})}>{nextInfo}&nbsp;<b>{formattedNextDateTime}</b></div>
  </HistoricalInputInlay>
}

export default HistoricalInput