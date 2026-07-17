import { Router } from "express"
import { UserRoutes } from "../modules/user/user.route"
import { AuthRoutes } from "../modules/auth/auth.route"
import { DivisionRoutes } from "../modules/division/division.route"

export const router = Router()

const moduleRoutes = [
    {
        path: "/user",
        router: UserRoutes
    },
    {
        path: "/auth",
        router: AuthRoutes
    },
    {
        path: "/division",
        router: DivisionRoutes
    }
    // {
    //     path: "/tour",
    //     router: TourRoutes
    // }
]

moduleRoutes.forEach((data) => {
    router.use(data.path, data.router)
})