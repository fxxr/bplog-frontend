import {useStatusLabel} from './store.js'
import React from 'react'
import {cls} from './utils.js'

export const StatusLabel = ({inline}) => {
  const statusLabel = useStatusLabel()
  return (<span className={cls('status-label', {inline})}>{statusLabel}</span>)
}