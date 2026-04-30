import { Router } from "express"
import { UserRoutes } from "../modules/user/user.route"

export const router = Router()

const moduleRoutes = [
    {
        path: "/user",
        router: UserRoutes
    },
    // {
    //     path: "/tour",
    //     router: TourRoutes
    // }
]

moduleRoutes.forEach((data) => {
    router.use(data.path, data.router)
})