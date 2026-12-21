import type { AdvertisementDto } from '#infrastructure/api/apartments'

// A flat as the pages show it. The API sends more (when it was crawled, the square meter price
// without the market comparison); `toAdvertisement` keeps what the pages use.

export enum RatingConfidence {
  None = 0,
  Low = 1,
  Medium = 2,
  High = 3,
}

export interface Advertisement {
  address: null | string
  buildingStatus: null | string
  cityName: null | string
  comparedArea: null | string
  comparedFlatsCount: null | number
  condition: null | string
  district: null | string
  floorNumber: number
  houseNumber: null | string
  id: number
  images: AdvertisementImage[]
  isDesign: boolean
  isTextAnalyzed: boolean
  link: string
  metroStations: MetroStation[]
  predictedMarketPrice: number
  publishedAt: null | string
  ratingConfidence: RatingConfidence
  renovationRating: null | number
  roomsCount: number
  shortDescription: string
  sourceId: string
  sourceName: string
  sourceType: number
  square: number
  squareMeterPrice: number
  subdistrict: null | string
  tags: string[]
  totalFloorsNumber: number
  totalPrice: number
  updatedAt: string
  valueArea: null | string
  valuePercentile: null | number
  valuePoolSize: null | number
}

// What the photo model sees on a photo. The API sends the number of the kind; the flat page gets
// it, the list does not.
export type PhotoKind =
  | 'bathroom'
  | 'floorPlan'
  | 'hallway'
  | 'irrelevant'
  | 'kitchen'
  | 'room'
  | 'view'

// In the order of the API's `PhotoType`.
const photoKinds: readonly PhotoKind[] = [
  'bathroom',
  'floorPlan',
  'hallway',
  'irrelevant',
  'kitchen',
  'room',
  'view',
]

export interface AdvertisementImage {
  // Finish grade from 1 to 6, only for photos of rooms.
  grade: null | number
  kind: null | PhotoKind
  url: string
}

export interface MetroStation {
  color: string
  distanceInMinutes: number
  distanceType: number
  id: number
  name: string
}

export function toAdvertisement(dto: AdvertisementDto): Advertisement {
  return {
    address: dto.address,
    buildingStatus: dto.buildingStatus,
    cityName: dto.cityName,
    comparedArea: dto.comparedArea ?? null,
    comparedFlatsCount: dto.comparedFlatsCount ?? null,
    condition: dto.condition,
    district: dto.district,
    floorNumber: dto.floorNumber,
    houseNumber: dto.houseNumber,
    id: dto.id,
    images: dto.images.map((image) => ({
      grade: image.grade ?? null,
      kind: photoKinds[image.type ?? -1] ?? null,
      url: image.url,
    })),
    isDesign: dto.isDesign,
    isTextAnalyzed: dto.isTextAnalyzed,
    link: dto.link,
    metroStations: dto.metroStations.map((station) => ({ ...station })),
    predictedMarketPrice: dto.predictedMarketPrice ?? 0,
    publishedAt: dto.publishedAt,
    ratingConfidence: dto.ratingConfidence,
    renovationRating: dto.renovationRating,
    roomsCount: dto.roomsCount,
    shortDescription: dto.shortDescription ?? '',
    sourceId: dto.sourceId,
    sourceName: dto.sourceName,
    sourceType: dto.sourceType,
    square: dto.square,
    squareMeterPrice: dto.squareMeterPrice,
    subdistrict: dto.subdistrict,
    tags: dto.tags ?? [],
    totalFloorsNumber: dto.totalFloorsNumber,
    totalPrice: dto.totalPrice,
    updatedAt: dto.updatedAt,
    valueArea: dto.valueArea ?? null,
    valuePercentile: dto.valuePercentile ?? null,
    valuePoolSize: dto.valuePoolSize ?? null,
  }
}
