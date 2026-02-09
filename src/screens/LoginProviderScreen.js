import LoginProvider from '../auth/LoginProvider.js'
import {MobileScreen} from './MobileScreen.js'

export const LoginProviderScreen = () => (
  <MobileScreen className="login-provider-screen" noDemo>
    <LoginProvider/>
  </MobileScreen>
)