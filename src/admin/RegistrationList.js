import {useRegistrations} from '../services/admin.js'
import VirtualTable from '../components/VirtualTable.js'
import {columns as cols} from './journals.js'
import {HandHeart} from '@phosphor-icons/react'
import {iff} from '../app/utils.js'
import {t} from 'i18next'

const refCell = r => iff(r.referralCode, () => <HandHeart size={16}/>)
const ref = ['ref', '', refCell, {title: t('ref'), align: 'center'}]

const columns = () => {
  const {recId, dateTime, ip, ipShort, userId, userIdShort, device, deviceStretch, browser} = cols
  return {
    mobile: [dateTime, ipShort, userIdShort, deviceStretch, ref],
    desktop: [recId, dateTime, ip, userId, browser, device, ref]
  }
}

const RegistrationList = ({dateInterval}) => {
  const loader = useRegistrations(dateInterval)
  const variant = dateInterval[0].equals(dateInterval[1]) ? 0 : 1
  const tableProps = {className: 'registration-table log-table', variant, columns}
  return <VirtualTable {...tableProps} loader={loader}/>
}

export default RegistrationList