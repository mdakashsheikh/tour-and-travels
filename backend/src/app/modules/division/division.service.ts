import { deleteImageFromCloudinary } from "../../config/cloudinary.config";
import { IDivision } from "./division.interface";
import { Division } from "./division.model";
import { Tour } from "../tour/tour.model";


const createDivision = async(payload: IDivision) => {
    
    const existingDivision = await Division.findOne({ name: payload.name })
    if(existingDivision) {
        throw new Error("A Division with this name already exists.")
    }
    
    const division = await Division.create(payload)
    
    return division;
}

const getAllDivision = async() => {
    const divisions = await Division.find()
    
    const totalDivision = await Division.countDocuments()
    
    return {
        data: divisions,
        meta: {
            total: totalDivision
        }
    }
}

const getSingleDivision = async(slug: string) => {
    const division = await Division.findOne({ slug })
    
    return {
        data: division
    }
}

const updateDivision = async(id: string, payload: Partial<IDivision>) => {
    
    const existingDivision = await Division.findById(id);
    if(!existingDivision) {
        throw new Error("Division not found!")
    }
    
    const duplicateDivision = await Division.findOne({
        name: payload.name,
        _id: { $ne: id }
    })
    
    if(duplicateDivision) {
        throw new Error("A division with this name already exists")
    }
    
    const updateDivision = await Division.findByIdAndUpdate(id, payload, { returnDocument: "after", runValidators: true })
    
    if(payload.thumbnail && existingDivision.thumbnail) {
        await deleteImageFromCloudinary(existingDivision.thumbnail)
    }
    
    return updateDivision
}

const deleteDivision = async(id: string) => {
    if (await Tour.exists({ division: id })) {
        throw new Error("This division has tours. Move or delete those tours first.")
    }
    await Division.findByIdAndDelete(id)
    
    return null
}

export const DivisionService = {
    createDivision,
    getAllDivision,
    getSingleDivision,
    updateDivision,
    deleteDivision
}