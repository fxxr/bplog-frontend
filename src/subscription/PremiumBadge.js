import {useNavigate} from 'react-router-dom'
import {useHasPremium} from '../app/store.js'
import {when} from '../app/utils.js'

export const PremiumBadge = () => {
  const navigate = useNavigate()
  const hasPremium = useHasPremium()
  const onClick = () => navigate('/premium')
  const badge = () => <span className="premium-badge badge" onClick={onClick}>PREMIUM</span>
  return when(hasPremium, badge)
}