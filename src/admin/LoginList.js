import {useLogins} from '../services/admin.js'
import VirtualTable from '../components/VirtualTable.js'
import {DeviceMobileSpeaker} from '@phosphor-icons/react'
import {columns as cols, withCell} from './journals.js'

const hstCell = r => r.hs ? <DeviceMobileSpeaker size={16}/> : null
const hst = ['hst', '', hstCell, {title: 'HST', align: 'center'}]
const userIdCell = r => r.isAdmin ? <span style={{color: 'var(--h1-color)'}}>{r.userId}</span> : r.userId
const userId = withCell(userIdCell, cols.userId)

const columns = () => {
  const {recId, dateTime, ip, device, deviceShort, browser} = cols
  return {
    mobile: [dateTime, ip, userId, deviceShort, hst],
    desktop: [recId, dateTime, ip, userId, browser, device, hst]
  }
}

const LoginList = ({dateInterval}) => {
  const loader = useLogins(dateInterval)
  const variant = dateInterval[0].equals(dateInterval[1]) ? 0 : 1
  const tableProps = {className: 'login-table log-table', variant, columns}
  return <VirtualTable {...tableProps} loader={loader}/>
}

export default LoginList