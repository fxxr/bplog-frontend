import {getIcon as getDefaultIcon} from '../screens/MainMenu.js'
import Menu from './Menu.js'
import {
  Minus,
  NumberFive,
  NumberFour,
  NumberOne, NumberSeven,
  NumberSix,
  NumberThree,
  NumberTwo,
  PresentationChart
} from '@phosphor-icons/react'
import {createContainer, toKebabCase} from '../app/utils.js'
import {useDemoMode, useLang} from '../app/store.js'
import {useNavigate} from 'react-router-dom'
import {useTranslation} from 'react-i18next'

export const WHATSAPP_LINK = 'https://wa.me/message/4HL2VGJHUV2BO1'

const support = [
  {
    section: 'help',
    items: [
      'faq',
      'quickStart',
      'demoMode',
      'whatsapp',
      'email'
    ]
  }
]

const usersGuide = [
  {
    section: 'usersGuide',
    items: [
      'intro',
      {
        section: 'diary',
        items: [
          'journal',
          'newInput',
          'measurementSeries',
        ]
      },
      {
        section: 'charts',
        items: [
          'chart',
          'chartPp',
          'chartMean',
          'distribution'
        ]
      },
      'amPmDiary',
      'export',
      'settings',
      // 'login'
    ]
  }
]

function getDigit(item) {
  switch (item) {
    case 'intro': return NumberOne
    case 'diary': return NumberTwo
    case 'charts': return NumberThree
    case 'amPmDiary': return NumberFour
    case 'export': return NumberFive
    case 'settings': return NumberSix
    case 'login': return NumberSeven
  }
}

const Contents = createContainer('help-contents')
const Column = createContainer('column')

const Help = () => {
  const {t} = useTranslation()
  const lang = useLang()
  const navigate = useNavigate()
  const {isDemoMode, leaveDemoMode} = useDemoMode()

  const onHelpClick = item => {
    if (['faq', 'quickStart'].includes(item)) {
      window.open(`/${lang}/doc/${toKebabCase(item)}.html`, '_blank')
    }
    else if (item === 'whatsapp') {
      window.open(WHATSAPP_LINK)
    }
    else if (item === 'email') {
      window.open(`mailto:${t('email')}`)
    }
    else if (item === 'demoMode') {
      if (isDemoMode) {
        leaveDemoMode()
      }
      else {
        navigate('/demo')
      }
    }
  }
  const usersGuideUrl = item => `/${lang}/doc/users-guide.html${item ? '#' + toKebabCase(item) : ''}`
  const onGuideClick = item => window.open(usersGuideUrl(item), '_blank')
  const sectionClickHandler = section => section === 'usersGuide' ? _s => onGuideClick() : undefined
  const keepKeys = ['help', 'usersGuide', 'faq', 'quickStart', 'whatsapp', 'email', 'demoMode']
  const getItemKey = item => keepKeys.includes(item) ? item : `guide.${item}`
  const getIcon = (item, level) => {
    if (item === 'demoMode' && isDemoMode) {
      return () => <PresentationChart size={16} className="active"/>
    }
    return keepKeys.includes(item) ? getDefaultIcon(item) : (level > 2 ? Minus : getDigit(item))
  }
  const attrs = {getItemKey, getIcon, getIconSize: () => 18}
  return <Contents>
    <Column><Menu contents={support} onItemClick={onHelpClick} {...attrs}/></Column>
    <Column><Menu contents={usersGuide} sectionClickHandler={sectionClickHandler} onItemClick={onGuideClick} {...attrs}/></Column>
  </Contents>
}

export default Help