import {useField} from '../app/fields.js'
import TextButtonField from '../components/TextButtonField.js'
import {ClipboardText} from '@phosphor-icons/react'

const LoginCodeInput = ({setLoginCode, loginCode: value}) => {
  const loginCode = useField('login-code-input', value, null, setLoginCode)
  const paste = async () => {
    if (navigator.clipboard) {
      try {
        const text = await navigator.clipboard.readText()
        setLoginCode(text)
      }
      catch (e) {
        console.error(e)
        throw e
      }
    }
  }
  return <TextButtonField buttonIcon={ClipboardText} onButtonClick={paste} className="login-code-input" {...loginCode.props}/>
}

export default LoginCodeInput