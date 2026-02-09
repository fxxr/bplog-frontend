import {useEffect, useLayoutEffect, useRef, useState} from 'react'

import {useReadingNavigation, useReadingsSaver} from '../app/readings'
import ReadingEditor from '../readings/ReadingEditor'
import Nav from '../components/Nav'
import {useTranslation} from 'react-i18next'
import {cls, createContainer, log, replace, toCamelCase, toKebabCase, when} from '../app/utils.js'
import AppTitle from '../components/AppTitle.js'
import {
  ChartColumn,
  Content,
  DesktopContainer,
  DesktopLayout,
  Header,
  ReadingsColumn,
  TabletContainer,
  TabletLayout
} from './screens.js'
import {
  useAdding,
  useAdminSection,
  useChartSection,
  useHistoricalInputData, useIsDemoMode, useIsNoData,
  useSetAdding,
  useSetChartSection,
} from '../app/store.js'
import BarChart from '../charts/BarChart.js'
import Readings from '../readings/Readings.js'
import LineChart from '../charts/LineChart.js'
import PieChart from '../charts/PieChart.js'
import ScatterChart from '../charts/ScatterChart.js'
import MeanChart from '../charts/MeanChart.js'
import DateInterval from '../components/DateInterval.js'
import {useBarChartDays, useDateInterval, useLineChartDays} from '../app/dates.js'
import {ChartMenu, ChartMenuItem, itemCustomizer, Menu, MenuItem, sectionCustomizer} from '../components/menus.js'
import {useNavigate} from 'react-router-dom'
import {Plus, UserCircle} from '@phosphor-icons/react'
import {t} from 'i18next'
import SettingsPanel from '../settings/SettingsPanel.js'
import ExportPanel, {ExportButtonBar} from '../reports/ExportPanel.js'
import {AM_PM, ChartChooser, ParamChooser, SIMPLE, useReportConfFields} from '../reports/reports.js'
import {isAdmin} from '../services/auth.js'
import PulsePressureChart from '../charts/PulsePressureChart.js'
import {Tooltip} from 'react-tooltip'
import {PopupMenu} from '../components/Menu.js'
import {getIcon} from './MainMenu.js'
import LoginProvider from '../auth/LoginProvider.js'
import {logout} from '../services/user.js'
import {useIsDesktop} from '../app/hooks.js'
import Help from '../components/Help.js'
import {RefLinkProvider} from '../ref/RefLinkProvider.js'
import Referees from '../ref/Referees.js'
import {PremiumPanel} from '../subscription/PremiumScreen.js'
import {PremiumBadge} from '../subscription/PremiumBadge.js'
import {AmPm} from '../reports/AmPm.js'
import {OrderPanel} from '../payments/Order.js'
import {NoDemo} from '../components/NoDemo.js'

const desktopSections = ['charts', 'amPm', 'export', 'settings', 'help']
const charts = ['chart', 'distribution', 'pp', 'mean']

function getChartMenuKey(section) {
  switch (section) {
    case 'chart': return 'sysDiaPressure'
    case 'pp': return 'pulsePressure'
    case 'distribution': return 'distribution'
    case 'mean': return 'meanPressure'
  }
}

const TitleBar = createContainer('title-bar')
const DistributionColumn = createContainer('distribution-column')

const UserAccount = ({openMenu}) => {
  const {t} = useTranslation()
  return <UserCircle
    alt={t('userAccount')}
    className={cls('user-account-icon')}
    size={32}
    weight="thin"
    data-tooltip-id="user-account-menu-tooltip"
    onClick={openMenu}
  />
}

const UserAccountMenu = ({closeMenu}) => {
  const navigate = useNavigate()
  const contents = [
    'premium',
    {
      section: 'account',
      items: [
        'loginProvider',
        // 'accountAccess',
        'logout',
      ]
    },
    {
      section: 'referralProgram',
      items: [
        'inviteFriend',
        'referees'
      ]
    },
  ]
  const onItemClick = item => {
    closeMenu()
    if (item === 'logout') {
      logout()
      window.location.replace('/')
    }
    else {
      navigate(`/${toKebabCase(item)}`)
    }
  }
  const attrs = {contents, getIcon, getIconSize: () => 18, onItemClick, sectionCustomizer, itemCustomizer}
  return <PopupMenu {...attrs}/>
}

const AddReadingButton = ({onAdd}) => {
  return (
    <button className="action-button" onClick={onAdd}>
      <Plus size={18}/>
      {t('addReading')}
    </button>
  )
}

const DesktopNav = ({navData, onAdd}) => {
  return <div className="desktop-nav">
    <AddReadingButton onAdd={onAdd}/>
    <Nav displayMode="one-row" {...navData}/>
  </div>
}

const ChartBlock = ({dateInterval, Chart, className}) => {
  const [[start, end]] = dateInterval
  const [ready, setReady] = useState(false)
  return <div className={cls('chart-block', className)}>
    {when(ready, () => <DateInterval dateInterval={dateInterval} concise={true}/>)}
    <Chart chart="line-block" from={start} till={end} notifyAvailable={() => setReady(true)}/>
  </div>
}

const DesktopScreen = ({section}) => {
  const {t} = useTranslation()
  const {currentYear, navData, scrollPos} = useReadingNavigation()
  const lineChartDays = useLineChartDays()
  const dateInterval = useDateInterval(lineChartDays)
  const [[start, end]] = dateInterval
  const navigate = useNavigate()
  const saver = useReadingsSaver()
  const setChartSection = useSetChartSection()
  const chartSection = useChartSection()
  const add = useAdding()
  const setAdd = useSetAdding()
  const [editRow, setEditRow] = useState()
  const [editSeriesItem, setEditSeriesItem] = useState()
  const editorRef = useRef()
  const isEditingRef = useRef(false)
  const isHome = section === 'readings'
  const isExport = section === 'export'
  const isCharts = section => charts.includes(section)
  const {nextDateTime} = useHistoricalInputData()
  const reportConf = useReportConfFields()
  const selParams = reportConf.params
  const selCharts = reportConf.charts
  const adminSection = useAdminSection()
  const [isAccountMenuHidden, setAccountMenuHidden] = useState(true)

  useLayoutEffect(() => {
    if (add) {
      editorRef?.current?.scrollIntoView()
    }
  })

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    }
  }, [])

  useEffect(() => {
    isEditingRef.current = Boolean(editRow)
  }, [editRow])

  function handleKeyDown(e) {
    switch (e.key) {
      case '+':
      case 'Insert':
        e.preventDefault()
        setAdd(true)
        break
      case '1':
      case '2':
      case '9':
        if (!isEditingRef.current) {
          setAdd(true)
        }
        break
    }
  }


  function addReading() {
    setAdd(true)
    navigate('/')
  }

  const setSection = section => () => {
    if (section === 'administration') {
      const url = section === 'administration' ?
        (adminSection === 'dashboard' ? '/a' : `/a/${adminSection}`) :
        `/${desktopSections.includes(section) ? toKebabCase(section) : ''}`
      navigate(url)
    }
    else if (section === 'charts') {
      navigate(`/${chartSection}`)
    }
    else {
      if (isCharts(section)) {
        setChartSection(section)
      }
      navigate(`/${section === 'readings' ? '' : toKebabCase(section)}`)
    }
  }

  const {unsaved, saveNew, saveError} = saver
  saveError && log({saveError})
  const noData = useIsNoData()
  const editing = {editRow, setEditRow, setEditSeriesItem, editSeriesItem}

  const appTitle = t('bloodPressureDiary')
  const admin = isAdmin() ? ['administration'] : []
  const account = section === 'account' ? ['account'] : []
  const isSectionSelected = s => toCamelCase(section) === s || s === 'charts' && isCharts(section)
  const isAmPm = section === 'am-pm'
  const showChartsMenu = isCharts(section) || section === 'charts'
  const menuItems = () => <>
    {['readings', ...desktopSections, ...account, ...admin].map(s =>
      (<MenuItem key={s} className={s} selected={isSectionSelected(s)} onClick={setSection(s)}>
        {t(replace({amPm: 'diary'}, s))}
      </MenuItem>)
    )}
    {section !== 'readings' ? <MenuItem className="add align-to-right" onClick={addReading}><Plus/></MenuItem> : null}
  </>
  const renderUserAccountMenu = () => <UserAccountMenu closeMenu={() => setAccountMenuHidden(true)}/>

  const chartMenu = () => <ChartMenu>
    {charts.map(c =>
      <ChartMenuItem key={c} className={`menu-item-${c}`} selected={section === c} onClick={setSection(c)}>
        {t(getChartMenuKey(c))}
      </ChartMenuItem>
    )}
  </ChartMenu>
  const navBlock = () => <DesktopNav navData={navData} onAdd={() => setAdd(true)}/>
  const readingEditor = () => (
    <ReadingEditor isNew
      onDone={() => setAdd(false)}
      save={saveNew}
      reading={unsaved}
      error={saveError}
      ref={editorRef}
    />
  )
  const dateIntervalBar = () => <DateInterval dateInterval={dateInterval} predefinedSet="extended"/>
  const paramChooser = () => <ParamChooser params={selParams}/>
  const chartChooser = () => <ChartChooser charts={selCharts}/>
  const exportButtonBar = () => <ExportButtonBar dateInterval={dateInterval[0]} fields={reportConf} reportType={isAmPm ? AM_PM : SIMPLE}/>
  const barChartDays = useBarChartDays()
  const barChart = () => <BarChart key="bar" days={barChartDays} className="chart-column-item"/>
  const lineChart = () => <ChartBlock key="lineBlock" dateInterval={dateInterval} Chart={LineChart} className="chart-column-item"/>
  const chart = () => <LineChart key="line" from={start} till={end}/>
  const pie = () => <PieChart key="pie" from={start} till={end}/>
  const scatter = () => <ScatterChart key="scatter" from={start} till={end} hideLoading={true}/>
  const mean = () => <MeanChart key="mean" from={start} till={end}/>
  const pp = () => <PulsePressureChart key="pp" from={start} till={end}/>
  const exporting = () => <ExportPanel key="reports" reportType={SIMPLE} from={start} till={end} params={selParams.selected} charts={selCharts.selected}/>
  const amPm = () => <AmPm key="am-pm" from={start} till={end} charts={selCharts.selected}/>
  const settings = () => <Content><SettingsPanel/></Content>
  const premium = () => <Content><NoDemo><PremiumPanel/></NoDemo></Content>
  const order = () => <Content><OrderPanel/></Content>
  const help = () => <Content><Help/></Content>
  const loginProvider = () => <Content><NoDemo><LoginProvider/></NoDemo></Content>
  const referees = () => <NoDemo><Referees/></NoDemo>
  const refLinkProvider = () => <Content><NoDemo><RefLinkProvider/></NoDemo></Content>
  const dispatchSections = sections => sections[section] ? sections[section]() : null
  const isDesktop = useIsDesktop()
  const isDemoMode = useIsDemoMode()
  const Container = isDesktop ? DesktopContainer : TabletContainer
  const Layout = isDesktop ? DesktopLayout : TabletLayout
  const readingsAndCharts = () => (
    <DesktopLayout>
      <ReadingsColumn>
        <Readings year={currentYear} saver={saver} editing={editing} scrollPos={scrollPos}/>
      </ReadingsColumn>
      {when(add, readingEditor)}
      {when(!add && !nextDateTime, () => (
        <ChartColumn>
          {when(!noData || isDemoMode, barChart, lineChart)}
        </ChartColumn>
      ))}
    </DesktopLayout>
  )
  const distribution = () => (
    <Layout>
      <DistributionColumn>{pie()}</DistributionColumn>
      <DistributionColumn>{scatter()}</DistributionColumn>
    </Layout>
  )

  return (
    <Container>
      <Header>
        <TitleBar>
          <AppTitle title={appTitle}/>
          <PremiumBadge/>
          <UserAccount openMenu={() => setAccountMenuHidden(false)}/>
          <Tooltip id="user-account-menu-tooltip" clickable openOnClick opacity={1} variant="light" render={renderUserAccountMenu} hidden={isAccountMenuHidden}/>
        </TitleBar>
        <Menu className={cls({charts: showChartsMenu})}>
          {menuItems()}
        </Menu>
        {when(showChartsMenu, chartMenu)}
        {when(isHome, navBlock)}
        {when(isCharts(section) || isExport || isAmPm, dateIntervalBar)}
        {when(isExport, paramChooser)}
        {when(isAmPm || isExport, chartChooser)}
        {when(isAmPm || isExport, exportButtonBar)}
      </Header>
      {when(isHome, readingsAndCharts)}
      {when(isAmPm, amPm)}
      {when(isExport, exporting)}
      {dispatchSections({
        chart, distribution, mean, pp,
        settings,
        premium,
        order,
        help,
        loginProvider,
        refLinkProvider,
        referees
      })}
    </Container>
  )
}

export default DesktopScreen