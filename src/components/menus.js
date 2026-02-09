import {cls, createContainer} from '../app/utils.js'
import {getCurrentUserNumber} from '../services/auth.js'
import {t} from 'i18next'
import {hasPremiumSubscription} from '../subscription/subscription.js'

export const Menu = createContainer('menu-bar')

export const MenuItem = ({children, className, selected, small, onClick, ...props}) => (
  <span className={cls('menu-item', className, {selected, small})} onClick={onClick} {...props}>
    {children}
  </span>
)

export const ChartMenu = createContainer('chart-menu')

export const ChartMenuItem = ({children, className, selected, small, onClick, ...props}) => (
  <span className={cls('chart-menu-item', className, {selected, small})} onClick={onClick} {...props}>
    {children}
  </span>
)

export const itemCustomizer = (item, content) => {
  if (item === 'premium') {
    const hasPremium = hasPremiumSubscription()
    return <>{hasPremium ? content : t('getPremium')}</>
  }
  return content
}

export const sectionCustomizer = (section, content) => {
  if (section === 'account') {
    return <>{content}&nbsp;&nbsp;<span className="user-number">#{getCurrentUserNumber()}</span></>
  }
  return content
}