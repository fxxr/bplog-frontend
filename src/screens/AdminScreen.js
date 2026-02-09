import {useTranslation} from 'react-i18next'
import {Content, Header} from './screens.js'
import {ButtonBar} from '../components/ButtonBar.js'
import '../css/admin.css'
import {appendIf, cls, when} from '../app/utils.js'
import {useDateInterval} from '../app/dates.js'
import {useLocaleCode, useSetAdminSection} from '../app/store.js'
import {useNavigate} from 'react-router-dom'
import DateInterval from '../components/DateInterval.js'
import {useIsMobile} from '../app/hooks.js'
import {Menu, MenuItem} from '../components/menus.js'
import React from 'react'
import {adminSections} from '../services/admin.js'
import RegistrationList from '../admin/RegistrationList.js'
import {Gauge} from '@phosphor-icons/react'
import ActivityList from '../admin/ActivityList.js'
import ErrorList from '../admin/ErrorList.js'
import Dashboard from '../admin/Dashboard.js'
import {MobileContainer} from './MobileContainer.js'

const AdminScreen = ({section}) => {
  const {t} = useTranslation()
  const navigate = useNavigate()
  const locale = useLocaleCode()
  const isMobile = useIsMobile()
  const setAdminSection = useSetAdminSection()
  const small = isMobile && locale !== 'en'
  const dateInterval = useDateInterval(0)
  const dates = dateInterval?.[0]
  const setSection = section => () => {
    setAdminSection(section)
    navigate(appendIf(section !== 'dashboard', '/a', `/${section}`))
  }
  const whenSection = (s, component) => when(s === section, component)
  const unlessDashboard = (component) => when(section !== 'dashboard', component)

  const dateIntervalBar = () => <DateInterval dateInterval={dateInterval} predefinedSet="log"/>
  const dashboard = () => <Content><Dashboard/></Content>
  const registrations = () => <RegistrationList dateInterval={dates}/>
  const activity = () => <ActivityList dateInterval={dates}/>
  const errors = () => <ErrorList dateInterval={dates}/>
  const payments = () => <Content>PAYMENTS</Content>

  const nonMobileSections = ['visits', 'logins', 'invoices']

  return (
    <MobileContainer noMenuButton>
      <Header>
        <h2 className={cls({small})}>
          <Menu>
            {adminSections.filter(s => !nonMobileSections.includes(s)).map(s =>
              (<MenuItem key={s} selected={section === s} small={small} onClick={setSection(s)}>
                {s === 'dashboard' ? <Gauge size={18}/> : t(s)}
              </MenuItem>)
            )}
          </Menu>
        </h2>
        {unlessDashboard(dateIntervalBar)}
      </Header>
      <>
        {whenSection('dashboard', dashboard)}
        {whenSection('registrations', registrations)}
        {whenSection('activity', activity)}
        {whenSection('errors', errors)}
        {whenSection('payments', payments)}
      </>
      <ButtonBar section="administration"/>
    </MobileContainer>
  )
}

export default AdminScreen