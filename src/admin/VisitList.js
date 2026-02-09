import {useVisits} from '../services/admin.js'
import VirtualTable from '../components/VirtualTable.js'
import {columns as cols, withCell} from './journals.js'

const userIdCell = r => r.isAdmin ? <span style={{color: 'var(--h1-color)'}}>{r.userId}</span> : r.userId

const columns = () => {
  const {dateTime, userId: defaultUserId, ip, device, deviceShort, browser} = cols
  const userId = withCell(userIdCell, defaultUserId)
  return {
    mobile:  [dateTime, ip, userId, deviceShort],
    desktop: [dateTime, ip, userId, browser, device]
  }
}

const VisitList = ({dateInterval}) => {
  const loader = useVisits(dateInterval)
  const variant = dateInterval[0].equals(dateInterval[1]) ? 0 : 1
  const tableProps = {className: 'login-table log-table', variant, columns}
  return <VirtualTable {...tableProps} loader={loader}/>
}

export default VisitList