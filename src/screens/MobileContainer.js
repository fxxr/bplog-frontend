import {cls, toKebabCase, when} from '../app/utils.js'
import {Content} from './screens.js'
import {useMenu} from '../app/store.js'
import {UserMenuBlock} from '../components/UserMenuButton.js'
import {useNavigate} from 'react-router-dom'
import CloseIcon from '../components/CloseIcon.js'
import {logout} from '../services/user.js'
import {UserMenu} from './UserMenu.js'
import {MainMenu} from './MainMenu.js'
import {CloseDialogButton} from '../components/CloseDialogButton.js'

const Container = ({className, children}) => <div className={cls('mobile-container', className)}>{children}</div>

export const MobileContainer = ({className, children, withUserMenu = false, onClose, noCloseButton}) => {
  const [displayMainMenu, _showMainMenu, hideMainMenu] = useMenu('main')
  const [displayUserMenu, showUserMenu, hideUserMenu] = useMenu('user')
  const navigate = useNavigate()
  const closeAll = () => {
    hideUserMenu()
    hideMainMenu()
  }
  const onMainMenuItemClick = item => {
    hideMainMenu()
    navigate(`/${toKebabCase(item)}`)
  }
  const onUserMenuItemClick = item => {
    if (item === 'logout') {
      logout()
      window.location.replace('/')
    }
    else {
      hideUserMenu()
      navigate(`/${toKebabCase(item)}`)
    }
  }

  if (displayMainMenu || displayUserMenu) {
    const mainMenu = () => <MainMenu onItemClick={onMainMenuItemClick} closeMenu={hideMainMenu}/>
    const userMenu = () => <UserMenu onItemClick={onUserMenuItemClick} closeMenu={hideUserMenu}/>
    return <Container>
      <Content>
        {when(displayMainMenu, mainMenu)}
        {when(displayUserMenu, userMenu)}
      </Content>
    </Container>
  }
  return <Container className={className}>
    {when(withUserMenu, () => <UserMenuBlock onClick={showUserMenu}/>)}
    {when(onClose, () => <CloseIcon onClose={onClose}/>)}
    {children}
    {when(onClose && !noCloseButton, () => <CloseDialogButton onClick={onClose}/>)}
  </Container>
}