"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const user_route_1 = require("../modules/user/user.route");
const auth_route_1 = require("../modules/auth/auth.route");
const division_route_1 = require("../modules/division/division.route");
const tour_route_1 = require("../modules/tour/tour.route");
const booking_route_1 = require("../modules/booking/booking.route");
const payment_route_1 = require("../modules/payment/payment.route");
const otp_route_1 = require("../modules/otp/otp.route");
const stats_route_1 = require("../modules/stats/stats.route");
exports.router = (0, express_1.Router)();
const moduleRoutes = [
    {
        path: "/user",
        router: user_route_1.UserRoutes
    },
    {
        path: "/auth",
        router: auth_route_1.AuthRoutes
    },
    {
        path: "/division",
        router: division_route_1.DivisionRoutes
    },
    {
        path: "/tour",
        router: tour_route_1.TourRoutes
    },
    {
        path: "/booking",
        router: booking_route_1.BookingRoutes
    },
    {
        path: "/payment",
        router: payment_route_1.PaymentRoutes
    },
    {
        path: "/otp",
        router: otp_route_1.OtpRoutes
    },
    {
        path: "/stats",
        router: stats_route_1.StatsRoutes
    },
];
moduleRoutes.forEach((data) => {
    exports.router.use(data.path, data.router);
});
