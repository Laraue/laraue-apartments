import { describe, expect, it } from 'vitest'

import {
  districtLabel,
  localizedPath,
  districtSlug,
  flatPath,
  listingPath,
  parseFlatId,
  parseRoomsSlug,
  roomsSlug,
} from './urls'

describe('districts', () => {
  it('writes the Russian names of the data in Latin letters', () => {
    expect(districtSlug('Сабуртало')).toBe('saburtalo')
    expect(districtSlug('Ваке')).toBe('vake')
    expect(districtSlug('Мтацминда')).toBe('mtatsminda')
    expect(districtSlug('Диди Дигоми')).toBe('didi-digomi')
    expect(districtSlug('Нахаловка')).toBe('nakhalovka')
  })

  it('keeps names that are Latin already and drops what cannot be an address', () => {
    expect(districtSlug('Old Tbilisi')).toBe('old-tbilisi')
    expect(districtSlug('  Ваке / 2 ')).toBe('vake-2')
  })

  it('shows a district as a title', () => {
    expect(districtLabel('Диди Дигоми')).toBe('Didi Digomi')
  })

  it('shows the Russian pages the district as the data has it', () => {
    expect(districtLabel('Диди Дигоми', 'ru')).toBe('Диди Дигоми')
    expect(districtLabel('Диди Дигоми', 'en')).toBe('Didi Digomi')
  })
})

describe('rooms', () => {
  it('has an address for each option and reads it back', () => {
    expect([1, 2, 3, 4].map(roomsSlug)).toEqual(['1-room', '2-room', '3-room', '4-plus-room'])
    expect(['1-room', '2-room', '3-room', '4-plus-room'].map(parseRoomsSlug)).toEqual([1, 2, 3, 4])
  })

  it('does not read anything else', () => {
    expect(parseRoomsSlug('5-room')).toBeNull()
    expect(parseRoomsSlug('0-room')).toBeNull()
    expect(parseRoomsSlug('2-rooms')).toBeNull()
  })
})

describe('listingPath', () => {
  it('builds the listing, district and rooms addresses', () => {
    expect(listingPath()).toBe('/tbilisi')
    expect(listingPath('Сабуртало')).toBe('/tbilisi/saburtalo')
    expect(listingPath('Сабуртало', 2)).toBe('/tbilisi/saburtalo/2-room')
  })
})

describe('flat addresses', () => {
  it('leads with the id and describes the flat', () => {
    expect(flatPath({ district: 'Сабуртало', id: 48_213, roomsCount: 2, square: 64.6 })).toBe(
      '/flat/48213-2-room-apartment-saburtalo-65m2',
    )
  })

  it('names a studio and leaves out an unknown district', () => {
    expect(flatPath({ district: null, id: 7, roomsCount: 0, square: 30 })).toBe(
      '/flat/7-studio-30m2',
    )
  })

  it('keeps an id of zero', () => {
    expect(flatPath({ district: null, id: 0, roomsCount: 1, square: 40 })).toBe(
      '/flat/0-1-room-apartment-40m2',
    )
  })

  it('reads the id back', () => {
    expect(parseFlatId('48213-2-room-apartment-saburtalo-65m2')).toBe(48_213)
    expect(parseFlatId('48213')).toBe(48_213)
  })

  it('does not read a slug without an id', () => {
    expect(parseFlatId('saburtalo')).toBeNull()
    expect(parseFlatId('12abc')).toBeNull()
  })
})

describe('localizedPath', () => {
  it('leaves English as it is and puts Russian under /ru', () => {
    expect(localizedPath('/tbilisi/vake', 'en')).toBe('/tbilisi/vake')
    expect(localizedPath('/tbilisi/vake', 'ru')).toBe('/ru/tbilisi/vake')
    expect(localizedPath('/', 'ru')).toBe('/ru')
    expect(localizedPath('/flat/1-studio-30m2', 'ru')).toBe('/ru/flat/1-studio-30m2')
  })
})
