/*
 * @LastEditors: Jerryk jerry@icewhale.org
 * @LastEditTime: 2023-03-17 16:46:57
 * @FilePath: /CasaOS-UI/src/events/index.js
 * @Description:
 *
 * Copyright (c) 2022 by IceWhale, All Rights Reserved.
 */

import { api } from '@/service/service.js'
import message_bus from '@/events/message_bus.js'

let messageBusDisabled = false
const ignoredMessageBusErrors = new Set()

export default function messageBus(name, params) {
  if (!params) {
    params = null
  }
  if (messageBusDisabled || !message_bus[name]) {
    return Promise.resolve()
  }
  return Promise.resolve(message_bus[name](params))
    .then((res) => {
      const properties = res.properties
      const eventName = res.name
      return api.post(`/v2/message_bus/event/casaos-ui/${eventName}`, properties)
    })
    .catch((error) => {
      const status = error?.response?.status
      const code = error?.code
      const shouldDisable = status === 404 || code === 'ERR_NETWORK'
      const errorKey = `${name}:${status || code || 'unknown'}`
      if (!ignoredMessageBusErrors.has(errorKey)) {
        ignoredMessageBusErrors.add(errorKey)
        console.warn(`message bus event skipped: ${name}`, status || code || error?.message)
      }
      if (shouldDisable) {
        messageBusDisabled = true
      }
    })
}
