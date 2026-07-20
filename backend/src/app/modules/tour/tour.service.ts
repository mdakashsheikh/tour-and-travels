import { QueryBuilder } from "../../utils/QueryBuilder";
import { tourSearchableFields } from "./tour.constant";
import { ITour } from "./tour.interface";
import { Tour } from "./tour.modle";

const createTour = async(payload: ITour) => {
    const existingTour = await Tour.findOne({ title: payload.title })
    if(existingTour) {
        throw new Error("A Tour with this title already exists")
    }
    
    const tour = await Tour.create(payload)
    
    return tour;
}

const getAllTour = async(query: Record<string, string>) => {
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
    
    const updateTour = await Tour.findByIdAndUpdate(id, payload, { new: true })
    
    return updateTour
}

const deleteTour = async(id: string) => {
    return await Tour.findByIdAndDelete(id)
}

export const TourService = {
    createTour,
    getAllTour,
    updateTour,
    deleteTour,
    
}