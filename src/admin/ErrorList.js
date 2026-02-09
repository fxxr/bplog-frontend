import {useErrors, useStackTrace} from '../services/admin.js'
import {useTranslation} from 'react-i18next'
import {cls} from '../app/utils.js'
import VirtualTable, {expandable} from '../components/VirtualTable.js'
import {Tooltip} from 'react-tooltip'
import {ErrorMessage} from '../components/messages.js'
import {journalColumns} from './journals.js'
import {LocalDate} from '@js-joda/core'
import {PlayCircle, PuzzlePiece} from '@phosphor-icons/react'

const StackDisplay = ({errorId, errorDate}) => {
  const {t} = useTranslation()
  const {data, isPending, error} = useStackTrace(errorId, errorDate)
  if (isPending) {
    return t('loadingStackTrace')
  }
  else if (error) {
    return <ErrorMessage>{error?.message}</ErrorMessage>
  }
  else {
    return <pre>{data}</pre>
  }
}

const StackLink = ({errorId, errorDate}) => {
  const {t} = useTranslation()
  const tooltipData = {
    'data-tooltip-id': 'stack-tooltip',
    'data-tooltip-content': `${errorId},${errorDate}`
  }
  return <span className="stack-link tooltip-link" {...tooltipData}>
    {t('stack')}
  </span>
}
const Badge = ({className, children}) => <span className={cls('badge', className)}>{children}</span>
const Icon = ({className, children}) => <span className={cls('icon', className)}>{children}</span>

function getBadge(rt, react, isMobile) {
  if (rt) {
    return isMobile ?
      <Icon className="runtime"><PlayCircle size={16}/></Icon> :
      <Badge className="runtime">Runtime</Badge>
  }
  else if (react) {
    return isMobile ?
      <Icon className="react"><PuzzlePiece size={16}/></Icon> :
      <Badge className="react">React</Badge>
  }
  return null
}

function renderStack(props) {
  if (props?.content) {
    const {content} = props
    const [errorId, errorIsoDate] = content.split(',')
    return <StackDisplay errorId={errorId} errorDate={errorIsoDate}/>
  }
  return null
}

const messageCell = isMobile => r => (<>
  {getBadge(r.rt, r.react, isMobile)}
  {r.message}
  {r.noStack ? null :
    <>&nbsp;(<StackLink errorId={r.id} errorDate={r.date.substring(0, 10)}/>)</>
  }
</>)
const messageColumn = isMobile => ['message', '<->', messageCell(isMobile), {expandable}]

const columns = {
  mobile: [...journalColumns.mobile, messageColumn(true)],
  desktop: [...journalColumns.desktop, messageColumn(false)]
}


const ErrorList = ({dateInterval}) => {
  const loader = useErrors(dateInterval)
  const singleDay = dateInterval[0].equals(dateInterval[1])
  const variant = singleDay ? 0 : 1
  const scrollToEnd = singleDay && dateInterval[0].equals(LocalDate.now())
  const tableProps = {className: 'error-table log-table', variant, columns, scrollToEnd}
  return <>
    <Tooltip id="stack-tooltip" openOnClick positionStrategy="fixed" variant="info" opacity={1} render={renderStack}/>
    <VirtualTable {...tableProps} loader={loader}/>
  </>
}

export default ErrorList