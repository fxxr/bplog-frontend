import {useTranslation} from 'react-i18next'
import {when} from '../app/utils.js'
import {DesktopContainer, Header} from '../screens/screens.js'
import {useSetAdminSection} from '../app/store.js'
import DateInterval from '../components/DateInterval.js'
import {useDateInterval} from '../app/dates.js'
import {Menu, MenuItem} from '../components/menus.js'
import {useNavigate} from 'react-router-dom'
import {Gauge, HouseLine} from '@phosphor-icons/react'
import ErrorList from './ErrorList.js'
import '../css/admin.css'
import LoginList from './LoginList.js'
import ActivityList from './ActivityList.js'
import {adminSections} from '../services/admin.js'
import RegistrationList from './RegistrationList.js'
import Dashboard from './Dashboard.js'
import VisitList from './VisitList.js'


const AdminDesktopScreen = ({section}) => {
  const {t} = useTranslation()
  const dateInterval = useDateInterval(0)
  const dates = dateInterval?.[0]
  const navigate = useNavigate()
  const setAdminSection = useSetAdminSection()
  const unlessDashboard = (component) => when(section !== 'dashboard', component)

  const setSection = section => () => {
    setAdminSection(section)
    const url = section === 'dashboard' ? '/a' : `/a/${adminSections.includes(section) ? section : ''}`
    navigate(url)
  }

  const menuItems = () => <>
    {adminSections.map(s =>
      (<MenuItem key={s} selected={section === s} className={`${s}-item`} onClick={setSection(s)}>
        {s === 'dashboard' ? <Gauge size={21}/> : t(s)}
      </MenuItem>)
    )}
  </>
  const dateIntervalBar = () => <DateInterval dateInterval={dateInterval} predefinedSet="log"/>
  const dashboard = () => <Dashboard/>
  const registrations = () => <RegistrationList dateInterval={dates}/>
  const logins = () => <LoginList dateInterval={dates}/>
  const visits = () => <VisitList dateInterval={dates}/>
  const activity = () => <ActivityList dateInterval={dates}/>
  const errors = () => <ErrorList dateInterval={dates}/>
  const goHome = () => navigate('/')
  const dispatchSections = sections => sections[section] ? sections[section]() : null

  return (
    <DesktopContainer className={`section-${section}`}>
      <Header>
        <Menu>
          {menuItems()}
          <MenuItem className="home align-to-right" onClick={goHome}>
            <HouseLine size={21}/>
          </MenuItem>
        </Menu>
        {unlessDashboard(dateIntervalBar)}
      </Header>
      {dispatchSections({
        dashboard,
        registrations,
        logins,
        visits,
        activity,
        errors
      })}
    </DesktopContainer>
  )
}

export default AdminDesktopScreen