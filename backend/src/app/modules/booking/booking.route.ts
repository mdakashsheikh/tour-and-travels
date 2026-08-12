import express from "express";
import { checkAuth } from "../../middlewares/checkAuth";
import { Role } from "../user/user.interface";
import { validateRequest } from "../../middlewares/validateRequest";

const router = express.Router()

router.post("/", 
    checkAuth(...Object.values(Role)),
)