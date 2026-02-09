import {useTranslation} from 'react-i18next'
import {cls, createContainer, iff, isStr, toKebabCase} from '../app/utils.js'
import {createContext, useContext} from 'react'

const PopupMenuContainer = createContainer('popup-menu')

export const PopupMenu = props =>
  <PopupMenuContainer>
    <Menu {...props}/>
  </PopupMenuContainer>

const MenuContext = createContext(null)

const Section = ({section, items, onItemClick, sectionClickHandler, sectionCustomizer, itemCustomizer, level = 1}) => {
  const {t, getItemKey} = useContext(MenuContext)
  const onClick = iff(sectionClickHandler?.(section), handler => () => handler(section))
  const clickable = Boolean(onClick)
  const customizer = sectionCustomizer ? sectionCustomizer : (s, c) => c
  return <section>
    {
      level === 1 ?
        <h3 className={cls('menu-section', {clickable})} onClick={onClick}>
          {customizer(section, t(getItemKey(section)))}
        </h3> :
        <Item key={section} item={section} onItemClick={onItemClick} level={level}/>
    }

    {items.map(item => isStr(item) ?
      <Item key={item} item={item} onItemClick={onItemClick} level={level + 1} itemCustomizer={itemCustomizer}/> :
      <Section key={item.section} section={item.section} items={item.items} onItemClick={onItemClick} itemCustomizer={itemCustomizer} level={level + 1}/>
    )}
  </section>
}

const TopItem = ({item, onItemClick, itemCustomizer}) => (
  <Item item={item} className="top-item" onItemClick={onItemClick} level={1} itemCustomizer={itemCustomizer}/>
)


const Item = ({item, className, onItemClick, itemCustomizer, level}) => {
  const menuContext = useContext(MenuContext)
  const {getIcon, getIconSize, getItemKey, t} = menuContext
  const Icon = getIcon(item, level)
  const itemPath = toKebabCase(item)
  const onClick = () => onItemClick(item)
  const customizer = itemCustomizer ? itemCustomizer : (item, c) => c
  return <span className={cls('menu-item', `menu-item-${itemPath}`, className)} onClick={onClick}>
    {Icon ? <Icon size={getIconSize(item)}/> : null}
    {customizer(item, t(getItemKey(item)))}
  </span>
}

const Menu = props => {
  const {
    contents,
    sectionClickHandler,
    sectionCustomizer,
    itemCustomizer,
    onItemClick,
    getItemKey = item => item,
    getIcon,
    getIconSize
  } = props
  const {t} = useTranslation()
  return <MenuContext.Provider value={{getItemKey, getIcon, getIconSize, t}}>
    {contents.map(node => isStr(node) ?
      <TopItem key={node} item={node} onItemClick={onItemClick} itemCustomizer={itemCustomizer}/> :
      <Section
        key={node.section}
        section={node.section}
        items={node.items}
        onItemClick={onItemClick}
        sectionClickHandler={sectionClickHandler}
        sectionCustomizer={sectionCustomizer}
        itemCustomizer={itemCustomizer}
      />
    )}
  </MenuContext.Provider>
}

export default Menu