import {useIsDemoMode} from '../app/store.js'
import DemoStub from './DemoStub.js'

export const NoDemo = ({children}) => {
  const isDemoMode = useIsDemoMode()
  if (isDemoMode) {
    return <DemoStub/>
  }
  else {
    return children
  }
}
