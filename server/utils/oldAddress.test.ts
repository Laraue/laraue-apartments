import { describe, expect, it } from 'vitest'

import { withoutCityPath } from './oldAddress'

describe('withoutCityPath', () => {
  it('drops the city and keeps the language, the district and the query', () => {
    expect(withoutCityPath('/tbilisi')).toBe('/')
    expect(withoutCityPath('/tbilisi/')).toBe('/')
    expect(withoutCityPath('/ru/tbilisi')).toBe('/ru')
    expect(withoutCityPath('/tbilisi?rooms=2')).toBe('/?rooms=2')
    expect(withoutCityPath('/ka/tbilisi/vake/2-room?a=1')).toBe('/ka/vake/2-room?a=1')
  })

  it('never leads to another site', () => {
    expect(withoutCityPath('/tbilisi//example-com')).toBe('/example-com')
    expect(withoutCityPath('/tbilisi//example.com')).toBeNull()
    expect(withoutCityPath('/tbilisi/\\example.com')).toBeNull()
  })

  it('leaves the other addresses alone', () => {
    expect(withoutCityPath('/')).toBeNull()
    expect(withoutCityPath('/old-tbilisi')).toBeNull()
    expect(withoutCityPath('/flat/1-studio-30m2')).toBeNull()
  })
})
