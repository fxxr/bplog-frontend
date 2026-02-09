import Button from '../components/Button'
import NumberInput from '../components/NumberInput'
import React, {forwardRef} from 'react'
import {cls, clsName, createContainer} from './utils'
import i18n from 'i18next'

const Fill = () => <div className="fill"/>
const Spacer = ({width}) => (<div style={{width: width + 'px'}}> </div>)

const EditorPanel = forwardRef(({isNew, inline, children, style}, ref) => {
  const className = cls('editor-panel', {'new': isNew, inline})
  return (<div className={className} style={style} ref={ref}>{children}</div>)
})
const EditorContainer = ({isNew, showError, children, style}) => (
  <div className={cls('editor-container', {'new': isNew, 'error': showError})} style={style}>{children}</div>
)
const ValidationError = ({errors = []}) => (
  errors.length > 0 ?
    <div className="validation-error">
      {errors.map((err, i) => <p key={i} {...clsName({focused: err.focused})}>{err.error}</p>)}
    </div> : null
)

const Header = createContainer('editor-header')
const DateRow = createContainer('date-row')
const InputRow = createContainer('input-row')
const ButtonRow = createContainer('button-row')
const ButtonGroup = createContainer('button-group')

const DeleteConfirmationRow = createContainer('delete-confirmation-row')

const SaveButton = ({...props}) => (<Button className="editor-button" primary {...props}>{i18n.t('save')}</Button>)
const CancelButton = ({...props}) => (<Button className="editor-button" {...props}>{i18n.t('cancel')}</Button>)

const Slash = createContainer('editor-slash')
const FieldBox = createContainer('field-box')

const Label = ({field, primary, className, children}) => {
  const style = field ? {gridArea: `${field}-label`, justifySelf: 'end'} : {}
  return <label className={cls('editor-label', {primary}, className)} style={style}>{children}</label>
}

const SysInput = (props) => (
  <NumberInput
    autoFocus
    primary
    size="3"
    min="50"
    max="240"
    {...props}
  />
)

const DiaInput = forwardRef((props, ref) => (
  <NumberInput
    primary
    size="3"
    min="35"
    max="140"
    ref={ref}
    {...props}
  />
))

const PulseInput = forwardRef((props, ref) => (
  <NumberInput
    size="3"
    min="30"
    max="200"
    ref={ref}
    {...props}
  />
))

export {
  EditorPanel,
  EditorContainer,
  Header,
  Fill,
  Label,
  DeleteConfirmationRow,
  DateRow,
  InputRow,
  ValidationError,
  ButtonRow,
  ButtonGroup,
  CancelButton,
  SaveButton,
  SysInput,
  DiaInput,
  PulseInput,
  Slash,
  Spacer,
  FieldBox
}