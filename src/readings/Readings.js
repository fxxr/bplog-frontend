import {useReadingsLoader} from '../app/readings.js'
import React, {useCallback} from 'react'
import {firefox} from '../app/utils.js'
import {ReadingList, VReadingList} from './ReadingList.js'
import LoadedList from '../components/LoadedList.js'

const Readings = ({year, saver, editing, scrollPos}) => {
  const loader = useReadingsLoader(year)
  const {rows, fadingRows, isLoading, loadError} = loader
  const {saveEdited, saveError, setSaveError, unsaved, setUnsaved} = saver
  const {editRow, setEditRow, editSeriesItem, setEditSeriesItem, editMode} = editing
  const isEmpty = rows && rows.length === 0

  const edit = useCallback(editReading, [rows])
  const onEditDone = useCallback(doneEditing, [rows])

  function editReading(reading, editSeriesItem) {
    setEditRow(reading)
    setEditSeriesItem(editSeriesItem)
  }

  function doneEditing() {
    setSaveError(null)
    setEditRow(null)
    setEditSeriesItem(null)
    setUnsaved(null)
  }

  const readingList = () => {
    const editRowId = editRow ? editRow.id : unsaved?.id
    const editId = editSeriesItem ? editSeriesItem.id : editRowId
    const props = {
      rows,
      fadingRows,
      editRowId,
      editId,
      save: saveEdited,
      editMode,
      edit,
      onEditDone,
      scrollPos: scrollPos(),
      error: saveError
    }
    return firefox ? <ReadingList {...props}/> : <VReadingList {...props}/>
  }
  const messages = {noData: 'noReadings'}
  return <LoadedList component={readingList} isLoading={isLoading} isEmpty={isEmpty} error={loadError} messages={messages}/>
}

export default Readings