import { Router } from "express"
import { UserRoutes } from "../modules/user/user.route"
import { AuthRoutes } from "../modules/auth/auth.route"
import { DivisionRoutes } from "../modules/division/division.route"
import { TourRoutes } from "../modules/tour/tour.route"
import { BookingRoutes } from "../modules/booking/booking.route"
import { PaymentRoutes } from "../modules/payment/payment.route"
import { OtpRoutes } from "../modules/otp/otp.route"
import { StatsRoutes } from "../modules/stats/stats.route"
import { ChatRoutes } from "../modules/chat/chat.route"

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
    },
    {
        path: "/tour",
        router: TourRoutes
    },
    {
        path: "/booking",
        router: BookingRoutes
    },
    {
        path: "/payment",
        router: PaymentRoutes
    },
    {
        path: "/otp",
        router: OtpRoutes
    },
    {
        path: "/stats",
        router: StatsRoutes
    },
    {
        path: "/chat",
        router: ChatRoutes
    },
]

moduleRoutes.forEach((data) => {
    router.use(data.path, data.router)
})