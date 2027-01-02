import { defineEventHandler, sendRedirect } from 'h3'

import { withoutCityPath } from '../utils/oldAddress'

export default defineEventHandler((event) => {
  const address = withoutCityPath(event.path)
  if (address !== null) {
    return sendRedirect(event, address, 301)
  }
})
