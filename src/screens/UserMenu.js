import {
  Devices, Gift,
  Key,
  QrCode,
  SignOut,
  User
} from '@phosphor-icons/react'
import CloseIcon from '../components/CloseIcon.js'
import Menu from '../components/Menu.js'
import {sectionCustomizer} from '../components/menus.js'

const contents = [
  {
    section: 'subscription',
    items: [
      'premium'
    ]
  },
  {
    section: 'account',
    items: [
      'loginProvider',
      'loginConfirmation',
      'logout',
    ]
  }
]

const icons = {
  account: User,
  accountAccess: Key,
  loginProvider: Devices,
  loginConfirmation: QrCode,
  logout: SignOut,
  premium: Gift,
  getPremium: Gift
}

export function getIcon(item) {
  return icons[item]
}

function getIconSize() {
  return 18
}

export const UserMenu = ({onItemClick, closeMenu}) => {
  const attrs = {contents, getIcon, getIconSize, sectionCustomizer}

  return <nav className="user-menu main-menu">
    <CloseIcon onClose={closeMenu}/>
    <Menu {...attrs} onItemClick={onItemClick}/>
  </nav>
}