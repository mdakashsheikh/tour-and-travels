import { Router }  from "express";
import { AuthControllers } from "./auth.controller";

const router = Router()

router.get("/login", AuthControllers.credentialsLogin)
router.post("/refresh-token", AuthControllers.getNewAccessToken)

export const AuthRoutes = router;