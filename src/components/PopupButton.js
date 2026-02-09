import {Tooltip} from 'react-tooltip'
import {cls, createContainer} from '../app/utils.js'

const PopupContainer = createContainer('popup-content')

const Popup = ({content}) => (
  <PopupContainer>
    {content}
  </PopupContainer>
)


export const PopupButton = ({content,...conf}) => {
  const {icon: Icon, id, alt, className, iconSize = 16, weight = 'regular'} = conf
  const tooltipId = `${id}-tooltip`
  const render = () => <Popup content={content}/>
  const openMenu = () => {}
  return <span className={cls('popup-button', className)}>
    <Icon
      alt={alt}
      size={iconSize}
      weight={weight}
      data-tooltip-id={tooltipId}
      onClick={openMenu}
    />
    <Tooltip
      id={tooltipId}
      clickable
      openOnClick
      opacity={1}
      variant="light"
      place="center"
      offset={0}
      noArrow={true}
      className="popup-button-tooltip"
      render={render}
    />
  </span>
}