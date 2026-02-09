import {cls, iff} from '../app/utils.js'
import {useTranslation} from 'react-i18next'
import {formatDate} from '../app/dateFormat.js'
import {useNavigate} from 'react-router-dom'
import {MobileScreen} from '../screens/MobileScreen.js'
import {useJsonQuery} from '../services/services.js'
import {useUpdateSubscription} from './subscription.js'
import '../css/subscriptions.css'
import {Section, Sections, Title} from '../components/sections.js'
import {ErrorMessage} from '../components/messages.js'


export function useQuerySubscription() {
  return useJsonQuery(['subscription'])
}

const ValidTill = ({end, isPending, isFree}) => {
  const {t} = useTranslation()
  const perpetually = () => <>{t('perpetually')}</>
  const validTill = () => <>
    {t('validTillF')}
    <span className="subscription-valid-till">{formatDate(end)}</span>
    {t('inclusive')}
  </>
  return (
    <span className="subscription-valid">
      {isPending ? null : (isFree ? t('freeDescription') : iff(end, validTill, perpetually))}
    </span>
  )
}

export const SubscriptionInfo = ({loader}) => {
  const {t} = useTranslation()
  const {data: subscription, isPending, error} = loader
  const err = () => <ErrorMessage>{error?.message}</ErrorMessage>
  const info = () => {
    const {type, end} = subscription ?? {}
    const typeClass = isPending ? 'subscription-loading' :
      (type === 'free' ? 'subscription-free' : 'subscription-premium')

    return <div className="subscription-info">
      <span className={cls('subscription-type', typeClass)}>
        {isPending ? t('loadingSubscription') : type?.toUpperCase() + ','}
      </span>
      <ValidTill end={end} isPending={isPending} isFree={type === 'free'}/>
    </div>
  }
  return iff(error, err, info)
}

export const PremiumPanel = () => {
  const {t} = useTranslation()
  const navigate = useNavigate()
  const loader = useQuerySubscription()

  const subscription = loader.data
  useUpdateSubscription(subscription)

  return <Sections>
    <Section>
      <Title>{t('currentSubscription')}</Title>
      <SubscriptionInfo loader={loader}/>
    </Section>
    <Section>
      <Title>{t('premiumBenefits')}</Title>
      <ul>
        <li>{t('premiumBenefit.noHistoryLimits')}</li>
        <li>{t('premiumBenefit.prioritySupport')}</li>
        <li>{t('premiumBenefit.newFeaturesAccess')}</li>
      </ul>
    </Section>
    <Section>
      <Title>{t('howToGetPremium')}</Title>
      <ol>
        <li><a onClick={() => navigate('/invite-friend')}>{t('waysToGetPremium.atNoCost')}</a> {t('waysToGetPremium.usingReferralProgram')}</li>
        <li><a onClick={() => navigate('/order')}>{t('waysToGetPremium.buy')}</a> <span> </span>
          {t('waysToGetPremium.for')} {t('price.amount')} {t('price.currency')} {t('price.aMonth')}
        </li>
      </ol>
    </Section>
  </Sections>
}

export const PremiumScreen = () => (
  <MobileScreen className="subscription-screen" noDemo>
    <PremiumPanel/>
  </MobileScreen>
)