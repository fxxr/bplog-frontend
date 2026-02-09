import {useEffect, useLayoutEffect, useRef, useState} from 'react'

import {useReadingNavigation, useReadingsSaver} from '../app/readings'
import ReadingEditor from '../readings/ReadingEditor'
import {ButtonBar} from '../components/ButtonBar'
import {ErrorMessage} from '../components/messages.js'
import Nav from '../components/Nav'
import {useTranslation} from 'react-i18next'
import {log, when} from '../app/utils.js'
import AppTitle from '../components/AppTitle.js'
import {Content, Header} from './screens.js'
import {useAdding, useHistoricalInputData, useIsNoData, useSetAdding, useSetting} from '../app/store.js'
import BarChart from '../charts/BarChart.js'
import Readings from '../readings/Readings.js'
import {useBarChartDays} from '../app/dates.js'
import {MobileContainer} from './MobileContainer.js'


const ReadingsScreen = () => {
  const {t} = useTranslation()
  const {currentYear, navData, scrollPos} = useReadingNavigation()
  const saver = useReadingsSaver()
  const noData = useIsNoData()

  const add = useAdding()
  const setAdd = useSetAdding()
  const [editMode, setEditMode] = useState(false)
  const editingMode = noData ? {} : {editMode, setEditMode}
  const [editRow, setEditRow] = useState()
  const [editSeriesItem, setEditSeriesItem] = useState()
  const editorRef = useRef()
  const {nextDateTime} = useHistoricalInputData()
  const [showBarChart, setShowBarChart] = useSetting('showBarChartInJournal')
  const chartMode = noData ? {} : {showBarChart, setShowBarChart}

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

  function handleKeyDown(e) {
    switch (e.key) {
      case '+':
      case 'Insert':
        e.preventDefault()
        setAdd(true)
        break
    }
  }

  const {saveNew, saveEdited, unsaved, setUnsaved, saveError, setSaveError} = saver
  saveError && log({saveError})
  const editModeValue = editMode ? 'enabled' : 'disabled'
  const editing = {editMode: editModeValue, setEditRow, setEditSeriesItem, editSeriesItem}

  const appTitle = t('bloodPressureDiary')
  const savingError = () => <ErrorMessage onClose={() => setSaveError(null)}>{saveError}</ErrorMessage>
  const readingEditorForNew = () => {
    const onAddingDone = () => setAdd(false)
    return (
      <ReadingEditor isNew onDone={onAddingDone} save={saveNew} reading={unsaved} error={saveError} ref={editorRef}/>
    )
  }
  const readingEditor = () => {
    const onEditDone = () => {
      setSaveError(null)
      setEditRow(null)
      setEditSeriesItem(null)
      setUnsaved(null)
    }
    const editedReading = editSeriesItem ?? editRow
    return (
      <ReadingEditor onDone={onEditDone} reading={editedReading} save={saveEdited} error={saveError} ref={editorRef}/>
    )
  }
  const header = () => <Header>
    <AppTitle title={appTitle} mobile={true}/>
    <Nav {...navData} editMode={editingMode} chartMode={chartMode}/>
    {when(saveError, savingError)}
  </Header>
  const content = () => <Content>
    <Readings year={currentYear} saver={saver} editing={editing} scrollPos={scrollPos}/>
  </Content>
  const barChartDays = useBarChartDays()
  const barChart = () => <BarChart days={barChartDays} hideLoading={true}/>
  const buttonBar = () => <ButtonBar section="readings" noData={noData}/>

  const showContent = !nextDateTime && !add && !editRow
  const showButtonBar = !(add || Boolean(editRow))

  return (
    <MobileContainer withUserMenu={!add && !editRow}>
      {when(showContent, header)}
      {when(showContent, content)}
      {when(add, readingEditorForNew)}
      {when(editRow, readingEditor)}
      {when(!add && !editRow && showBarChart && !nextDateTime, barChart)}
      {when(showButtonBar && !nextDateTime, buttonBar)}
    </MobileContainer>
  )
}

export default ReadingsScreen