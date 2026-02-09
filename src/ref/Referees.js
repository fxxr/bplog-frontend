import VirtualTable from '../components/VirtualTable.js'
import {fromMillis} from '../app/dates.js'
import {
  formatDateInterval,
  useDateFormatter,
  useDateTimeFormatter,
  useDateTimeShortFormatter
} from '../app/dateFormat.js'
import {t} from 'i18next'
import {useReferees} from '../services/ref.js'
import {useTranslation} from 'react-i18next'
import {Gift, HourglassMedium, Prohibit} from '@phosphor-icons/react'
import {LocalDate} from '@js-joda/core'
import {useLocaleCode} from '../app/store.js'
import {countString} from '../app/messages.js'
import {Tooltip} from 'react-tooltip'
import {cls} from '../app/utils.js'
import {useIsMobile} from '../app/hooks.js'
import {useRefreshSubscription} from '../subscription/subscription.js'

const rewardInst = 'ICO Redeemed PREMIUM for 1 month, January 17th - February 18th, 2015'

const num = ['num', '123', r => r.num, {align: 'center'}]
const dateTimeCol = (key, inst, dateTimeFormatter) => [key, inst, r => formatDateTime(r.dateTime, dateTimeFormatter)]
const rewardCol = dateIntervalFormatter => ['reward', rewardInst, r => getReward(r.reward, dateIntervalFormatter)]
const rewardMobileCol = dateIntervalFormatter => ['reward', '<->', r => getReward(r.reward, dateIntervalFormatter, true)]

const columns = (dateTimeFormatter, dateTimeShortFormatter, dateIntervalFormatter, t) => {
  const dateTime = dateTimeCol('registrationDate', '', dateTimeFormatter)
  const dateTimeShort = dateTimeCol('registrationDateShort', '22.12.25 22:00', dateTimeShortFormatter)
  const reward = rewardCol(dateIntervalFormatter)
  const rewardMobile = rewardMobileCol(dateIntervalFormatter)
  const label = ['label', t('relativesAndFriends'), r => r.label]
  const labelMobile = ['label', t('relatives'), r => r.label]
  return ({
    mobile: [num, dateTimeShort, labelMobile, rewardMobile],
    desktop: [num, dateTime, label, reward]
  })
}

const RewardLink = ({rewardId}) => {
  const {t} = useTranslation()
  const tooltipData = {
    'data-tooltip-id': 'reward-tooltip',
    'data-tooltip-content': `${rewardId}`
  }
  return <span className="reward-link tooltip-link" {...tooltipData}>
    {t('rewardStatus.redeemed')}
  </span>
}

const RefusalLink = () => {
  const {t} = useTranslation()
  return <span className="refusal-link tooltip-link" data-tooltip-id="refusal-tooltip">
    {t('rewardStatus.refused')}
  </span>
}

function formatDateTime(millis, formatter) {
  const localDateTime = fromMillis(millis)
  return formatter.format(localDateTime)
}

function getRewardInfo(reward, dateIntervalFormatter) {
  const subscription = reward?.subscription
  if (subscription) {
    const subscriptionType = subscription.type.toUpperCase()
    const period = getPeriod(subscription.period)
    const start = LocalDate.parse(subscription.start)
    const end = LocalDate.parse(subscription.end)
    const dates = dateIntervalFormatter(start, end)
    return <span className="reward-info">
      {`${subscriptionType}, ${period}, ${dates}`}
    </span>
  }
  return null
}

function getPeriod(period) {
  const m = period.match(/^(\d{1,4})([dwmqy])$/)
  if (m) {
    const [, strValue, unit] = m
    const value = parseInt(strValue)
    switch (unit) {
      case 'd': return countString(value, 'days', t)
      case 'w': return countString(value, 'weeks', t)
      case 'm': return countString(value, 'months', t)
      case 'q': return countString(value, 'quarters', t)
      case 'y': return countString(value, 'years', t)
    }
  }
}

function getRedeemedReward(reward, dateIntervalFormatter, isMobile) {
  if (isMobile) {
    return <span className="reward-status reward-redeemed">
      <Gift size={16}/> <RewardLink rewardId={reward.id}/>
    </span>
  }
  return <>
    {getRedeemedStatus()}
    <span className="reward-info">&nbsp;&mdash;&nbsp;</span>
    {getRewardInfo(reward, dateIntervalFormatter)}
  </>
}

function getRefusal(isMobile) {
  if (isMobile) {
    return <span className="reward-status reward-refused">
      <Prohibit size={16}/> <RefusalLink/>
    </span>
  }
  return getRefusedStatus()
}

function getPendingStatus() {
  return <span className="reward-status reward-pending">
    <HourglassMedium size={16}/> {t('rewardStatus.pending')}
  </span>
}

function getRedeemedStatus() {
  return <span className="reward-status reward-redeemed">
    <Gift size={16}/>  {t('rewardStatus.redeemed')}
  </span>
}

function getRefusedStatus() {
  return <>
    <span className="reward-status reward-refused">
      <Prohibit size={16}/>  {t('rewardStatus.refused')}
    </span>
    <span className="refusal-info">&nbsp;&mdash;&nbsp;</span>
    <span className="reward-info refusal-info">
      {t('refRewardRefusalReason')}
    </span>
  </>
}

function getReward(reward, dateIntervalFormatter, isMobile) {
  switch (reward.status) {
    case 'pending': return getPendingStatus()
    case 'redeemed': return getRedeemedReward(reward, dateIntervalFormatter, isMobile)
    case 'refused': return getRefusal(isMobile)
    default: return null
  }
}

function getRewardInfoRender(referees, dateIntervalFormatter) {
  return props => {
    if (props?.content && referees?.length > 0) {
      const rewardId = props.content
      const reward = referees.find(r => r.reward.id === rewardId)?.reward
      if (reward) {
        return getRewardInfo(reward, dateIntervalFormatter)
      }
    }
  }
}

const Referees = () => {
  const {t} = useTranslation()
  const locale = useLocaleCode()
  const isMobile = useIsMobile()
  const dateFormatter = useDateFormatter(true)
  const dateTimeFormatter = useDateTimeFormatter()
  const dateTimeShortFormatter = useDateTimeShortFormatter()
  const dateIntervalFormatter = (start, end) => formatDateInterval(start, end, locale, t, dateFormatter, true)?.text
  const loader = useReferees()
  useRefreshSubscription()

  const header = () => <h2>{t('referees')}</h2>
  const messages = {noData: 'noReferees'}
  const className = cls('referees-list', {fullWidth: isMobile})
  const tableProps = {header, className, columns: columns(dateTimeFormatter, dateTimeShortFormatter, dateIntervalFormatter, t), messages}
  return <>
    <h2>{t('referees')}</h2>
    <Tooltip id="reward-tooltip" openOnClick positionStrategy="fixed" variant="success" opacity={1}
             render={getRewardInfoRender(loader.data?.rows, dateIntervalFormatter)}/>
    <Tooltip id="refusal-tooltip" openOnClick positionStrategy="fixed" variant="error" opacity={1}>
      {t('refRewardRefusalReason')}
    </Tooltip>
    <VirtualTable {...tableProps} loader={loader}/>
  </>
}

export default Referees