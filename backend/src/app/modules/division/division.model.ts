import { model, Schema } from "mongoose";
import { IDivision } from "./division.interface";

const divisionSchema = new Schema<IDivision>({
    name: { type: String, required: true, unique: true },
    slug: { type: String, unique: true },
    thumbnail: { type: String },
    description: { type: String }
}, {
    timestamps: true
});

divisionSchema.pre("save", async function() {
    if(this.isModified("name")) {
        const baseSlug = this.name.toLowerCase().split(" ").join("-")
        let slug = `${baseSlug}-division`
        
        let counter = 0;
        while(await Division.exists({ slug })) {
            slug = `${slug}-${counter++}`
        }
        
        this.slug = slug
    }
    
    return
})

divisionSchema.pre("findOneAndUpdate", async function () {
    const division = this.getUpdate() as Partial<IDivision>
    
    if(division.name ) {
        const baseSlug = division.name.toLowerCase().split(" ").join("-")
        let slug = `${baseSlug}-division`
        const selfId = this.getQuery()._id
        
        let counter = 0;
        while(await Division.exists({ slug, _id: { $ne: selfId } })) {
            slug = `${baseSlug}-division-${counter++}`
        }
        
        division.slug = slug
    }
    
    this.setUpdate(division)
    return
})

export const Division = model<IDivision>("Division", divisionSchema)