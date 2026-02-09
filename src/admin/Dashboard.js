import {cls, isInt, when} from '../app/utils.js'
import {useDashboardValues} from '../services/admin.js'
import {useTranslation} from 'react-i18next'
import {createContext, useContext} from 'react'
import {WarningCircle} from '@phosphor-icons/react'

const LoadingContext = createContext(null)

const DashboardContainer = ({children}) => {
  return <div className="dashboard">
    {children}
  </div>
}

const Section = ({title, children}) => {
  return <>
    <h2>{title}</h2>
    <div className="dashboard-section">
      {children}
    </div>
  </>
}

const Indicator = ({name, value, t}) => {
  const {isAvailable, isPending, error} = useContext(LoadingContext)
  const na = value => typeof value === 'undefined' ? t('notAvailableAbbr') : value
  return <div className={cls('indicator', `indicator-${name}`)}>
    <h3>{t(name)}</h3>
    <div className="indicator-container">
      <span className="indicator-value">
        {when(isPending, () => '...')}
        {when(isAvailable, () => na(value))}
        {when(error, () => <WarningCircle size={24} style={{color: 'darkred'}}/>)}
      </span>
    </div>
  </div>
}

const Dashboard = () => {
  const {t} = useTranslation()
  const {data, isPending, error}  = useDashboardValues()
  const isAvailable = !isPending && !error
  const today = data?.today ?? {}
  const rollingDay = data?.rollingDay ?? {}
  return <DashboardContainer>
    <LoadingContext.Provider value={{isAvailable, isPending, error}}>
    <Section title={t('today')}>
      <Indicator name={'registrations'} value={today.registrations} t={t}/>
      <Indicator name={'visits'} value={today.visits} t={t}/>
      <Indicator name={'errors'} value={today.errors} t={t}/>
    </Section>
    <Section title={t('rollingDay')}>
      <Indicator name={'registrations'} value={rollingDay.registrations} t={t}/>
      <Indicator name={'visits'} value={rollingDay.visits} t={t}/>
      <Indicator name={'errors'} value={rollingDay.errors} t={t}/>
    </Section>
    </LoadingContext.Provider>
  </DashboardContainer>

}

export default Dashboard