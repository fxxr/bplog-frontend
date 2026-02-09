import {createContainer, createParamLink, when} from '../app/utils.js'
import {useTranslation} from 'react-i18next'
import LabelField from '../components/LabelField.js'
import {Loaded} from '../components/Loaded.js'
import {useSetSubscriptionLiveUpdate} from '../app/store.js'
import CopyValueField from '../components/CopyValueField.js'
import {useRefCode} from '../services/ref.js'
import QRCode from 'react-qr-code'
import Or from '../components/Or.js'
import {InfoMessage} from '../components/messages.js'
import {Fragment, useEffect, useRef} from 'react'
import {setItem} from '../app/storage.js'
import {hasPremiumSubscription} from '../subscription/subscription.js'
import {toMillis} from '../app/dates.js'
import {LocalDateTime} from '@js-joda/core'
import {TextField} from '../components/TextField.js'
import {useField, useFocused} from '../app/fields.js'
import ActionButton from '../components/ActionButton.js'
import {ActionLink} from '../components/ActionLink.js'


const Form = createContainer('ref-link-provider provider-form')

const RefLinkExample = ({label, setLabel}) => {
  return <ActionLink onClick={() => setLabel(label)} secondary>{label}</ActionLink>
}

const RefLinkExamples = ({setLabel}) => {
  const {t} = useTranslation()
  const labelExamples = [t('localSocialNet'), t('neighbors'), t('classMates')]

  return (<div className="ref-label-examples">
    {t('refLabelExamples')}:
    {labelExamples.map((label, i) => <Fragment key={label}>
      {i > 0 ? ', ' : ' '}
      <RefLinkExample label={label} setLabel={setLabel}/>
    </Fragment>)}
  </div>)
}

const RefLink = ({refLink}) => <CopyValueField value={refLink} className="ref-link"/>

const RefQrCode = ({refLink}) => {
  return <div className="ref-qr-code qr-code">
    <QRCode value={refLink}/>
  </div>
}


export const RefLinkProvider = () => {
  const {t} = useTranslation()
  const setLiveSubscriptionUpdate = useSetSubscriptionLiveUpdate()
  const labelRef = useRef()
  const [focused, focusProps] = useFocused()
  const refLabel = useField('refLabel')
  const {refCode, isPending, error} = useRefCode(refLabel.value, !focused)
  const refLink = refCode ? createParamLink('r', refCode) : undefined
  const onKeyDown = e => {
    if (e.key === 'Enter') {
      blurRefLabel()
    }
  }

  useEffect(() => {
    if (!hasPremiumSubscription()) {
      setItem('dailySubscriptionUpdate', true)
      setItem('liveSubscriptionUpdate', toMillis(LocalDateTime.now().plusDays(1)))
      setLiveSubscriptionUpdate(true)
    }
  }, [])

  function blurRefLabel() {
    labelRef.current?.blur()
  }

  const genButton = () => <ActionButton onClick={blurRefLabel}>{t('generateRefLink')}</ActionButton>
  const form = () => {
    if (refCode === '') {
      return <InfoMessage>{t('referralProgramUnavailable')}</InfoMessage>
    }
    return <Form>
      <LabelField label={t('refLink')}><RefLink refLink={refLink}/></LabelField>
      <Or/>
      <LabelField label={t('refQrCode')}><RefQrCode refLink={refLink}/></LabelField>
    </Form>
  }

  return <form>
    <h2>{t('invitingFriend')}</h2>
    <LabelField label={t('refLabel')} info={t('refLabelDescription')}>
      <TextField {...refLabel.props}  {...focusProps} onKeyDown={onKeyDown} ref={labelRef}/>
      <RefLinkExamples setLabel={refLabel.setValue}/>
    </LabelField>
    {when(focused && isPending, genButton)}
    <Loaded component={form} {...{isPending, error, loadingMessageKey: focused ? '' : 'generatingRefLink'}}/>
  </form>
}