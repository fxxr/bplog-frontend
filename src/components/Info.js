import {Info as InfoIcon} from '@phosphor-icons/react'
import {Tooltip} from 'react-tooltip'
import {createId} from '@paralleldrive/cuid2'
import {useIsMobile} from '../app/hooks.js'
import {textWrap} from '../app/utils.js'

export const Info = ({info}) => {
  const isMobile = useIsMobile()
  if (info) {
    const id = createId()
    const wrapIfMobile = text => isMobile ? textWrap(text, 50) : [text]
    const appendBrs = text => text.replace('\n', '<br/>')
    const html = appendBrs(wrapIfMobile(info).join('\n'))
    return <>
      <InfoIcon className="info info-label" data-tooltip-id={id} data-tooltip-html={html}/>
      <Tooltip id={id} variant="info"/>
    </>
  }
}
