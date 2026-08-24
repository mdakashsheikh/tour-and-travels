import { CloudinaryStorage } from "multer-storage-cloudinary";
import { cloudinaryUpload } from "./cloudinary.config";
import multer from "multer";

const storage = new CloudinaryStorage({
    cloudinary: cloudinaryUpload,
    params: {
        public_id: (req, file) => {
            // my image.png =>  4545adsfsdfs-45454dfsdfsf-my-image.png
            const fileName = file.originalname
                .toLowerCase()
                .replace(/\s+/g, "-") // empty space removed and replace with dash
                .replace(/\./g, "-")
                // eslint-disable-next-line no-useless-escape
                .replace(/[^a-z0-9\-\.]/g, '')
                
            const extension = file.originalname.split(".").pop()
            
            // binary -> 0, 1 hexa decimal -> 0-9 A-F base 36 -> 0-9 a-z
            const uniqueFileName = Math.random().toString(36).substring(2) + "-" + Date.now() + "-" +fileName + "." + extension
            
            return uniqueFileName;
        }
    }
})

export const multerUpload = multer({ storage: storage })