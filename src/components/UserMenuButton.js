import {UserCircle} from '@phosphor-icons/react'
import {PremiumBadge} from '../subscription/PremiumBadge.js'

const UserMenuButton = ({onClick}) => {
  return <span className="menu-button" onClick={onClick}>
    <UserCircle size="32" weight="thin"/>
  </span>
}

export const UserMenuBlock = ({onClick}) => {
  return <div className="menu-block">
    <PremiumBadge/>
    <UserMenuButton onClick={onClick}/>
  </div>
}