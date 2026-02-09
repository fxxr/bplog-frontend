import ReadingEditor from './ReadingEditor'
import {useLayoutEffect, useRef} from 'react'

const Cell = ({colSpan, children}) => (<td className="editor-cell" colSpan={colSpan}>{children}</td>)

export const ReadingEditorCell = ({reading, colSpan, save, onEditDone, shouldScroll, error}) => {
  const editorRef = useRef(null)
  useLayoutEffect(() => {
    if (shouldScroll) {
      editorRef?.current.scrollIntoView({block: 'end'})
    }
  }, [])

  return (
    <Cell colSpan={colSpan}>
      <ReadingEditor isInline onDone={onEditDone} reading={reading} save={save} error={error} ref={editorRef}/>
    </Cell>
  )
}