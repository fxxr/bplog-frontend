import {useNavigate} from 'react-router-dom'
import {MobileContainer} from './MobileContainer.js'
import {useIsDemoMode} from '../app/store.js'
import DemoStub from '../components/DemoStub.js'

export const MobileScreen = ({className, noDemo, children, noCloseButton}) => {
  const navigate = useNavigate()
  const isDemoMode = useIsDemoMode()
  const onClose = () => navigate('/')
  return (
    <MobileContainer className={className} onClose={onClose} noCloseButton={noCloseButton}>
      {noDemo && isDemoMode ? <DemoStub/> : children}
    </MobileContainer>
  )
}