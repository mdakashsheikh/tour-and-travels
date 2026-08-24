// Frontend -> From data with image file -> Form Data -> Req (Body + File)
// Multer -> Form Data -> File -> Uploads Folder -> req.files = Image

import { v2 as cloudinary } from 'cloudinary'
import { envVars } from './env'

cloudinary.config({
    cloud_name: envVars.CLOUDINARY.CLOUDINARY_CLOUD_NAME,
    api_key: envVars.CLOUDINARY.CLOUDINARY_API_KEY,
    api_secret: envVars.CLOUDINARY.CLOUDINARY_API_SECRET
})

export const cloudinaryUpload = cloudinary