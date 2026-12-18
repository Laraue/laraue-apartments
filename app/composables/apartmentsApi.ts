import {useApartmentsClient} from "~/composables/apartmentsClient";

export interface Advertisement {
    sourceId: string
    link: string
    sourceType: SourceType
    sourceName: string
    square: number
    roomsCount: number
    floorNumber: number
    totalFloorsNumber: number
    totalPrice: number
    predictedMarketPrice: number
    squareMeterPrice: number
    realSquareMeterPrice: number
    renovationRating: number | null
    ratingConfidence: RatingConfidence
    isDesign: boolean
    updatedAt: string
    crawledAt: string
    firstTimeCrawledAt: string
    shortDescription: string
    address: string | null
    houseNumber: string | null
    cityName: string | null
    district: string | null
    subdistrict: string | null
    publishedAt: string | null
    comparedFlatsCount: number | null
    comparedArea: string | null
    condition: string | null
    buildingStatus: string | null
    metroStations: Array<MetroStation>
    images: Array<AdvertisementImage>
}

export interface MetroStation{
    name: string
    distanceInMinutes: string
    distanceType: number
    color: string
    id: number
}

export interface AdvertisementImage{
    url: string
}

export enum SourceType {
    SsGe = 0,
    All = 999,
}

export enum RatingConfidence {
    None = 0,
    Low = 1,
    Medium = 2,
    High = 3,
}

export class Filter {
    minDate = null
    maxDate = null
    minPrice : number | null = null
    maxPrice : number | null = null
    minPerSquareMeterPrice = null
    maxPerSquareMeterPrice = null
    minRenovationRating : number | null = null
    maxRenovationRating : number | null = null
    minSquare = null
    maxSquare = null
    roomsCount = [] as number[]
    cityId: number | null = null
    excludeFirstFloor = false
    excludeLastFloor = false
    sortBy = 0
    sortOrder: number | null = 0
    metroIds: number[] = []
    distanceInMinutes: number | null = null
    source: SourceType | null = null
    searchString: string | null = null
    areas: string[] = []
}

export interface Area {
    district: string
    subdistrict: string | null
    count: number
}

export interface MetroStationOption {
    id: number
    name: string
}

// the last rooms option stands for that many rooms or more
export const maxRoomsOption = 4
const maxRooms = 20

export const useApartmentsApi = () => {
    const client = useApartmentsClient()

    const loadApartments = async (filter: Filter, page: number, perPage: number) : Promise<Advertisement[]> => {

        const result = await client<PaginationData<Advertisement>>('advertisements/list', {
            method: 'POST',
            body: {
                filter: {
                    ...filter,
                    minPrice: filter.minPrice ? filter.minPrice * 1000 : null,
                    maxPrice: filter.maxPrice ? filter.maxPrice * 1000 : null,
                    source: toNumber(filter.source),
                    distanceInMinutes: toNumber(filter.distanceInMinutes),
                    metroIds: toNumber(filter.metroIds),
                    sortOrder: toNumber(filter.sortOrder),
                    roomsCount: filter.roomsCount.flatMap(rooms => rooms === maxRoomsOption
                        ? Array.from({ length: maxRooms - rooms + 1 }, (_, i) => rooms + i)
                        : [rooms]),
                },
                pagination: {
                    page: page,
                    perPage: perPage,
                }
            }
        });

        return result.data;
    }

    const toNumber = (source: any) => {
        if (source === null || source === undefined)
            return null;

        if (Array.isArray(source))
            return source.map(s => parseFloat(s));

        return parseFloat(source);
    }

    const loadAreas = () => client<Area[]>('advertisements/areas')

    const loadMetroStations = () => client<MetroStationOption[]>('metro-stations')

    return {
        loadAreas,
        loadMetroStations,
        loadApartments,
    }
}