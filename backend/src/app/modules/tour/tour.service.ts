import { QueryBuilder } from "../../utils/QueryBuilder";
import { tourSearchableFields } from "./tour.constant";
import { ITour, ITourType } from "./tour.interface";
import { Tour, TourType } from "./tour.model";

const createTour = async(payload: ITour) => {

    const existingTour = await Tour.findOne({ title: payload.title })
    if(existingTour) {
        throw new Error("A Tour with this title already exists")
    }
    
    const tour = await Tour.create(payload)
    
    return tour;
}

const getAllTours = async(query: Record<string, string>) => {
    const queryBuilder = new QueryBuilder(Tour.find(), query)
    
    const tour = await queryBuilder
        .search(tourSearchableFields)
        .filter()
        .sort()
        .fields()
        .paginate()
        
    const [data, meta] = await Promise.all([
        tour.build(),
        queryBuilder.getMeta()
    ])
    
    return {
        data, meta
    }
}

const updateTour = async(id: string, payload: Partial<ITour>) => {
    const existingTour = await Tour.findById(id)
    if(!existingTour) {
        throw new Error("Tour not found!")
    }

    if(payload.images && payload.images.length > 0 && existingTour.images && Number(existingTour.images) > 0) {
        payload.images = [...payload.images, ...existingTour.images]
    }

    if(payload.deleteImages && payload.deleteImages.length > 0 && existingTour.images && existingTour.images.length > 0) {
        const resetDBImage = existingTour.images.filter(imageUrl => !payload.deleteImages?.includes(imageUrl))
        
        payload.images = [...resetDBImage];
    }

    const updateTour = await Tour.findByIdAndUpdate(id, payload, { new: true })

    return updateTour
}

const deleteTour = async(id: string) => {
    return await Tour.findByIdAndDelete(id)
}

const createTourType = async(payload: ITourType) => {
    const existingTourType = await TourType.findOne({ name: payload.name })
    
    if(existingTourType) {
        throw new Error("Tour type already exists.")
    }
    
    const tourType = await TourType.create(payload)
    return tourType
}

const updateTourType = async(id: string, payload: ITourType) => {
    const existingTourType = await TourType.findById(id)
    if(!existingTourType) {
        throw new Error("Tour type not found!")
    }
    
    const updatedTourType = await TourType.findByIdAndUpdate(id, payload, { new: true })
    
    return updatedTourType
}

const deleteTourType = async(id: string) => {
    const existingTourType = await TourType.findById(id)
    
    if(!existingTourType) {
        throw new Error("Tour type not found!")
    }
    
    return await TourType.findByIdAndDelete(id)
}

const getAllTourTypes = async() => {
    return await TourType.find()
}


export const TourService = {
    createTour,
    getAllTours,
    updateTour,
    deleteTour,
    createTourType,
    updateTourType,
    deleteTourType,
    getAllTourTypes,
}