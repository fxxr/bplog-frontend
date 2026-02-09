import {RefLinkProvider} from './RefLinkProvider.js'
import {MobileScreen} from '../screens/MobileScreen.js'

export const RefLinkScreen = () => (
  <MobileScreen className="ref-link-screen" noDemo>
    <RefLinkProvider/>
  </MobileScreen>
)