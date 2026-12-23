import { describe, expect, it, vi } from 'vitest'

import type { Advertisement } from '../../shared/advertisement'
import type { Area, ListingDeps } from './ListingPage.deps'
import { buildListingHeading, buildListingSeo } from './listingSeo'
import { loadListingPageData } from './loadListingPageData'

const areas: Area[] = [
  { count: 8, district: 'Сабуртало', subdistrict: 'Ваке-Сабуртало' },
  { count: 5, district: 'Сабуртало', subdistrict: null },
  { count: 3, district: 'Ваке', subdistrict: null },
]

function createDeps(flats = 21): ListingDeps {
  return {
    loadAdvertisements: vi.fn<ListingDeps['loadAdvertisements']>(() =>
      Promise.resolve(Array.from({ length: flats }, () => ({}) as Advertisement)),
    ),
    loadAreas: vi.fn<ListingDeps['loadAreas']>(() => Promise.resolve(areas)),
    loadMetroStations: vi.fn<ListingDeps['loadMetroStations']>(() =>
      Promise.resolve([
        { id: 2, name: 'Station B' },
        { id: 1, name: 'Station A' },
      ]),
    ),
    loadStats: vi.fn<ListingDeps['loadStats']>(() =>
      Promise.resolve({
        descriptionsRead: 2100,
        flats: 2268,
        flatsWithRiskFlags: 400,
        photosAnalyzed: 24_800,
      }),
    ),
  }
}

describe('loadListingPageData', () => {
  it('loads the first page of the whole city for /tbilisi', async () => {
    const deps = createDeps()
    const data = await loadListingPageData(deps, [], {})

    expect(data?.district).toBeNull()
    expect(data?.filter.areas).toEqual([])
    expect(deps.loadAdvertisements).toHaveBeenCalledWith(data?.filter, 0, 21)
  })

  it('hands the numbers of the analysis to the page', async () => {
    const data = await loadListingPageData(createDeps(), [], {})

    expect(data?.initial.stats).toEqual({
      descriptionsRead: 2100,
      flats: 2268,
      flatsWithRiskFlags: 400,
      photosAnalyzed: 24_800,
    })
  })

  it('shows the page without the numbers when the API cannot give them', async () => {
    const deps = createDeps()
    deps.loadStats = () => Promise.reject(new Error('down'))

    const data = await loadListingPageData(deps, [], {})

    expect(data?.initial.stats).toBeNull()
    expect(data?.initial.advertisements).toHaveLength(21)
  })

  it('sorts the metro stations by name', async () => {
    const data = await loadListingPageData(createDeps(), [], {})

    expect(data?.initial.metroStations.map((station) => station.name)).toEqual([
      'Station A',
      'Station B',
    ])
  })

  it('filters by the district the address names', async () => {
    const data = await loadListingPageData(createDeps(), ['saburtalo'], {})

    expect(data?.district).toBe('Сабуртало')
    expect(data?.filter.areas).toEqual(['Сабуртало'])
  })

  it('filters by the district and the rooms', async () => {
    const data = await loadListingPageData(createDeps(), ['vake', '2-room'], {})

    expect(data?.rooms).toBe(2)
    expect(data?.filter.roomsCount).toEqual([2])
  })

  it('lets the query add to the filter the address sets', async () => {
    const data = await loadListingPageData(createDeps(), ['vake'], { minPrice: '50' })

    expect(data?.filter.areas).toEqual(['Ваке'])
    expect(data?.filter.minPrice).toBe(50)
  })

  it('answers nothing for an address that does not exist', async () => {
    const deps = createDeps()

    expect(await loadListingPageData(deps, ['nowhere'], {})).toBeNull()
    expect(await loadListingPageData(deps, ['vake', '9-room'], {})).toBeNull()
    expect(await loadListingPageData(deps, ['vake', '2-room', 'extra'], {})).toBeNull()
    expect(deps.loadAdvertisements).not.toHaveBeenCalled()
  })

  it('shows the city page even when the lists of areas and stations fail', async () => {
    const deps = createDeps()
    deps.loadAreas = () => Promise.reject(new Error('down'))
    deps.loadMetroStations = () => Promise.reject(new Error('down'))

    const data = await loadListingPageData(deps, [], {})

    expect(data?.initial.areas).toEqual([])
  })

  it('fails a district page when the areas cannot be loaded', async () => {
    const deps = createDeps()
    deps.loadAreas = () => Promise.reject(new Error('down'))

    await expect(loadListingPageData(deps, ['vake'], {})).rejects.toThrow('down')
  })
})

describe('listing SEO', () => {
  it('names the page after the district and the rooms', async () => {
    const data = await loadListingPageData(createDeps(), ['saburtalo', '2-room'], {})

    expect(buildListingHeading(data!, 'en')).toBe(
      '2-room apartments for sale in Saburtalo, Tbilisi',
    )
    expect(buildListingHeading({ district: null, rooms: null }, 'en')).toBe(
      'Apartments for sale in Tbilisi',
    )
    expect(buildListingHeading({ district: null, rooms: 4 }, 'en')).toBe(
      '4+ room apartments for sale in Tbilisi',
    )
  })

  it('indexes the city page and a district with enough flats', async () => {
    const city = await loadListingPageData(createDeps(), [], {})
    const district = await loadListingPageData(createDeps(), ['vake'], {})

    expect(buildListingSeo(city!, {}, 'en').noindex).toBe(false)
    expect(buildListingSeo(district!, {}, 'en')).toMatchObject({
      noindex: false,
      paths: { en: '/tbilisi/vake', ru: '/ru/tbilisi/vake' },
    })
  })

  it('keeps a district with a few flats out of search results', async () => {
    const district = await loadListingPageData(createDeps(4), ['vake'], {})

    expect(buildListingSeo(district!, {}, 'en').noindex).toBe(true)
  })

  it('keeps a filtered list out and points at the page without the filter', async () => {
    const data = await loadListingPageData(createDeps(), ['vake'], { minPrice: '50' })
    const seo = buildListingSeo(data!, { minPrice: '50' }, 'en')

    expect(seo.noindex).toBe(true)
    expect(seo.paths.en).toBe('/tbilisi/vake')
  })

  it('writes the site, breadcrumbs and the list of flats for the city page', async () => {
    const data = await loadListingPageData(createDeps(2), [], {})
    const nodes = buildListingSeo(data!, {}, 'en').jsonLd?.('https://a.test', 'en') ?? []

    expect(nodes.map((node) => node['@type'])).toEqual(['WebSite', 'BreadcrumbList', 'ItemList'])
    expect(nodes[2]?.itemListElement).toHaveLength(2)
  })

  it('leaves the site out of a district page and ends the breadcrumbs there', async () => {
    const data = await loadListingPageData(createDeps(2), ['vake', '2-room'], {})
    const nodes = buildListingSeo(data!, {}, 'en').jsonLd?.('https://a.test', 'en') ?? []

    expect(nodes.map((node) => node['@type'])).toEqual(['BreadcrumbList', 'ItemList'])
    const crumbs = (nodes[0]?.itemListElement ?? []) as { item: string }[]
    expect(crumbs.map((item) => item.item)).toEqual([
      'https://a.test/tbilisi',
      'https://a.test/tbilisi/vake',
      'https://a.test/tbilisi/vake/2-room',
    ])
  })

  it('writes the Russian page: heading, title, addresses and the ru district names', async () => {
    const data = await loadListingPageData(createDeps(2), ['vake', '2-room'], {})
    const seo = buildListingSeo(data!, {}, 'ru')

    expect(buildListingHeading(data!, 'ru')).toBe('2-комнатные квартиры на продажу в Ваке, Тбилиси')
    expect(seo.title).toBe(
      '2-комнатные квартиры на продажу в Ваке, Тбилиси, Грузия: рейтинг по качеству ремонта',
    )
    expect(seo.paths.ru).toBe('/ru/tbilisi/vake/2-room')

    const nodes = seo.jsonLd?.('https://a.test', 'ru') ?? []
    const crumbs = (nodes[0]?.itemListElement ?? []) as { item: string }[]
    expect(crumbs.map((item) => item.item)).toEqual([
      'https://a.test/ru/tbilisi',
      'https://a.test/ru/tbilisi/vake',
      'https://a.test/ru/tbilisi/vake/2-room',
    ])
  })
})
