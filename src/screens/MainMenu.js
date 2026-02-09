import {
  BookOpenText, ChartLine,
  Devices,
  EnvelopeSimple,
  FileLock,
  FilePdf,
  Files,
  FileText,
  GearSix,
  Gift,
  Info,
  Key,
  PresentationChart, QrCode,
  Question,
  RocketLaunch,
  SealQuestion,
  ShareFat,
  SignOut,
  TelegramLogo,
  User,
  UsersFour,
  UserSound,
  WhatsappLogo
} from '@phosphor-icons/react'
import CloseIcon from '../components/CloseIcon.js'
import Menu from '../components/Menu.js'
import {createContainer, toKebabCase} from '../app/utils.js'
import {useDemoMode, useLang} from '../app/store.js'
import {WHATSAPP_LINK} from '../components/Help.js'
import {sectionCustomizer} from '../components/menus.js'
import {DiaryAmPm} from '../app/icons.js'
import {useNavigate} from 'react-router-dom'
import {t} from 'i18next'
import {CloseDialogButton} from '../components/CloseDialogButton.js'
import {isAdmin} from '../services/auth.js'

const helpContents = [
  'about',
  'privacyPolicy',
  'termsOfUse',
  {
    section: 'help',
    items: [
      'faq',
      'quickStart',
      'toggleDemoMode',
      'usersGuide',
      'whatsapp',
      'email'
    ]
  },
]

const icons = {
  about: Info,
  account: User,
  accountAccess: Key,
  amPm: DiaryAmPm,
  charts: ChartLine,
  demoMode: PresentationChart,
  email: EnvelopeSimple,
  export: FilePdf,
  faq: SealQuestion,
  help: Question,
  inviteFriend: UserSound,
  loginProvider: Devices,
  loginConfirmation: QrCode,
  logout: SignOut,
  premium: Gift,
  getPremium: Gift,
  privacyPolicy: FileLock,
  quickStart: RocketLaunch,
  referees: UsersFour,
  reports: Files,
  settings: GearSix,
  share: ShareFat,
  telegram: TelegramLogo,
  termsOfUse: FileText,
  toggleDemoMode: PresentationChart,
  usersGuide: BookOpenText,
  whatsapp: WhatsappLogo,
}

export function getIcon(item) {
  return icons[item]
}

function getIconSize(item) {
  switch (item) {
    case 'settings':
    case 'amPm':
      return 24
    default:
      return 18
  }
}

const documents = {
  about: ['about'],
  legal: ['privacyPolicy', 'termsOfUse'],
  doc: ['faq', 'quickStart', 'usersGuide']
}

function getDocKind(item) {
  for (const [docKind, items] of Object.entries(documents)) {
    if (items.includes(item)) {
      return docKind
    }
  }
}

function onMenuItemClick(onItemClick, lang, onToggleDemoMode) {
  return item => {
    if (item === 'whatsapp') {
      window.open(WHATSAPP_LINK)
    }
    else if (item === 'email') {
      window.open(`mailto:${t('email')}`)
    }
    else {
      const docKind = getDocKind(item)
      if (docKind) {
        if (docKind === 'about') {
          window.open(`/${lang}/about.html`, '_blank')
        }
        else {
          window.open(`/${lang}/${docKind}/${toKebabCase(item)}.html`, '_blank')
        }
      }
      else if (item === 'toggleDemoMode') {
        onToggleDemoMode()
      }
      else {
        onItemClick(item)
      }
    }
  }
}

const HelpSection = createContainer('main-menu-section help-section')
const ItemsSection = createContainer('main-menu-section items-section')


export const MainMenu = ({onItemClick, closeMenu}) => {
  const lang = useLang()
  const navigate = useNavigate()
  const {isDemoMode, exitDemoMode} = useDemoMode()

  function onToggleDemoMode() {
    closeMenu()
    if (isDemoMode) {
      exitDemoMode()
      navigate('/')
    }
    else {
      navigate('/demo')
    }
  }

  function itemCustomizer(item, content) {
    if (item === 'toggleDemoMode') {
      return t(isDemoMode ? 'exitDemoMode' : 'enterDemoMode')
    }
    return content
  }

  const contents = [
    'settings',
    'amPm',
    ...(isAdmin() ? ['charts'] : []),
    'export',
    'premium',
    {
      section: 'referralProgram',
      items: [
        'inviteFriend',
        'referees'
      ]
    },
  ]

  const attrs = {contents, getIcon, getIconSize, sectionCustomizer, itemCustomizer}
  const helpAttrs = {...attrs, contents: helpContents}

  return <nav className="main-menu">
    <CloseIcon onClose={closeMenu}/>
    <HelpSection>
      <Menu {...helpAttrs} onItemClick={onMenuItemClick(onItemClick, lang, onToggleDemoMode)}/>
    </HelpSection>
    <ItemsSection>
      <Menu {...attrs} onItemClick={onMenuItemClick(onItemClick, lang, onToggleDemoMode)}/>
    </ItemsSection>
    <CloseDialogButton onClick={closeMenu}/>
  </nav>
}