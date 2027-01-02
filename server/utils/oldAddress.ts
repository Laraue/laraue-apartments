// Before the site had a domain with the city in it, the listing was under /tbilisi, /ru/tbilisi and
// /ka/tbilisi. Returns the address without it, the query kept, or null for any other address.
// The parts are joined again one by one: `/tbilisi//example.com` must not become `//example.com`,
// which a browser takes for another site.
export function withoutCityPath(url: string): null | string {
  const match = /^(\/ru|\/ka)?\/tbilisi(\/[a-z0-9/-]*)?(\?.*)?$/.exec(url)
  if (!match) {
    return null
  }
  const [, language = '', rest = '', query = ''] = match
  const path = [language.slice(1), ...rest.split('/')].filter(Boolean).join('/')
  return `/${path}${query}`
}
