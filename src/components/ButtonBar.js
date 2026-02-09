import {Link} from "react-router-dom"
import {ArrowBendLeftDown, ChartLine, GearSix, IconContext, Notebook, Plus, Users, List} from '@phosphor-icons/react'
import {cls, when} from '../app/utils.js'
import {t} from 'i18next'
import {useAddReading, useAdminSection, useChartSection, useLocaleCode, useMenu} from '../app/store.js'
import {useTranslation} from 'react-i18next'
import {isAdmin} from '../services/auth.js'

const ICON_SIZE = 22

const IconButton = ({children, Icon, iconSize, primary, current, className, ...props}) => {
  const weight = current ? {weight: 'regular'} : {weight: 'light'}
  return (
    <button className={cls('main-button', className, {primary, current})} {...props}>
      {<Icon size={iconSize || ICON_SIZE} {...weight}/>}<br/>
      {children}
    </button>
  )
}

const ReadingsButton = props => (<IconButton Icon={Notebook} {...props}>{t('journal')}</IconButton>)
const AddReadingButton = ({add, title, ...props}) => (<IconButton Icon={Plus} primary iconSize={30} onClick={add} {...props}>{title}</IconButton>)
const MainMenuButton = ({showMainMenu, ...props}) => (<IconButton Icon={List} {...props} onClick={showMainMenu}>{t('menu')}</IconButton>)
const ChartsButton = props => (<IconButton Icon={ChartLine} {...props}>{t('charts')}</IconButton>)
const AdminButton = props => (<IconButton Icon={Users} {...props} className="admin-button">{t('admin')}</IconButton>)
const SettingsButton = props => (<IconButton Icon={GearSix} {...props}>{t('settings')}</IconButton>)
const AddButtonIndicator = () => <div className="add-button-indicator">
  <ArrowBendLeftDown weight="bold"/>
  <span>{t('addFirstReading')}</span>
</div>

export const ButtonBar = ({section, noData, isChart}) => {
  const {t} = useTranslation()
  const chartSection = useChartSection()
  const adminSection = useAdminSection()
  const adminUrl = adminSection === 'dashboard' ? '/a' : `/a/${adminSection}`
  const locale = useLocaleCode()
  const add = useAddReading()
  const [,showMainMenu,] = useMenu('main')
  return (
    <IconContext.Provider value={{size: 24, weight: "light", mirrored: false}}>
      <div className="button-bar">
        <Link to="/"><ReadingsButton current={section === 'readings'}/></Link>
        <span style={{position: 'relative'}}>
          {when(noData, () => <AddButtonIndicator/>)}
          <AddReadingButton add={add} title={t('addReadingMobile')}/>
        </span>
        <span><MainMenuButton showMainMenu={showMainMenu}/></span>
        {isAdmin() ?
          <Link to={adminUrl}><AdminButton current={section === 'administration'}/></Link> :
          <Link to={`/${chartSection}`}><ChartsButton current={isChart}/></Link>
          // <Link to="/settings"><SettingsButton current={section === 'settings'}/></Link>
        }
      </div>
    </IconContext.Provider>
  )
}