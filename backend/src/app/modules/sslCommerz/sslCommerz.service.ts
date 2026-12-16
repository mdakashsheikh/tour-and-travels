/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from 'http-status-codes';
import axios from "axios";
import { envVars } from "../../config/env";
import { ISSLCommerz } from "./sslCommerz.interface";
import AppError from "../../errorHelpers/AppError";
import { Payment } from '../payment/payment.model';

// Short enough to finish inside Vercel's function time limit.
const SSL_INIT_TIMEOUT_MS = 15000;

const sslPaymentInit = async(payload: ISSLCommerz) => {
    
    try {
        const data = {
            store_id: envVars.SSL.SSL_STORE_ID,
            store_passwd: envVars.SSL.SSL_STORE_PASS,
            total_amount: payload.amount,
            currency: 'BDT',
            tran_id: payload.transactionId,
            success_url: `${envVars.SSL.SSL_SUCCESS_BACKEND_URL}?transactionId=${payload.transactionId}&amount=${payload.amount}&status=success`,
            fail_url: `${envVars.SSL.SSL_FAIL_BACKEND_URL}?transactionId=${payload.transactionId}&amount=${payload.amount}&status=fail`,
            cancel_url: `${envVars.SSL.SSL_CANCEL_BACKEND_URL}?transactionId=${payload.transactionId}&amount=${payload.amount}&status=cancel`,
            ipn_url: envVars.SSL.SSL_IPN_URL,
            shipping_method: "N/A",
            product_name: "Tour",
            product_category: "Service",
            product_profile: "General",
            cus_name: payload.name,
            cus_email: payload.email,
            cus_add1: payload.address,
            cus_add2: "N/A",
            cus_city: "Dhaka",
            cus_state: "Dhaka",
            cus_postcode: "1000",
            cus_country: "Bangladesh",
            cus_phone: payload.phoneNumber,
            cus_fax: "01711223344",
            ship_name: "N/A",
            ship_add1: "N/A",
            ship_add2: "N/A",
            ship_city: "N/A",
            ship_state: "N/A",
            ship_postcode: "1000",
            ship_country: "N/A"
        }
        
        const response = await axios({
            method: "POST",
            url: envVars.SSL.SSL_PAYMENT_API,
            data: data,
            headers: { "Content-Type" : "application/x-www-form-urlencoded" },
            // Without a timeout, a gateway outage leaves the booking request hanging forever.
            timeout: SSL_INIT_TIMEOUT_MS
        })

        // SSLCommerz answers 200 even on failure; only a GatewayPageURL means the session started.
        if (!response.data?.GatewayPageURL) {
            console.log("Payment init rejected", response.data?.status, response.data?.failedreason)
            throw new AppError(httpStatus.BAD_GATEWAY, "Could not start the payment. Please try again later.")
        }

        return response.data
    } catch (error: any) {
        if (error instanceof AppError) throw error
        console.log("Payment Error Occured", error?.code, error?.message)
        if (axios.isAxiosError(error) && (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT")) {
            throw new AppError(httpStatus.GATEWAY_TIMEOUT, "The payment gateway is not responding. Please try again in a few minutes.")
        }
        throw new AppError(httpStatus.BAD_GATEWAY, "Could not reach the payment gateway. Please try again later.")
    }
}

const validatePayment = async(payload: any) => {
    
    try {
        const response = axios({
            method: "POST",
            url: `${envVars.SSL.SSL_VALIDATION_API}?val_id=${payload.val_id}&store_id=${envVars.SSL.SSL_STORE_ID}&store_passwd=${envVars.SSL.SSL_STORE_PASS}`
        })
        
        await Payment.updateOne(
            { transactionId: payload.tran_id }, 
            { paymentGatewayData: (await response).data },
            { runValidators: true }
        )
        
    } catch (error: any) {
        console.log(error)
        throw new AppError(401, `Payment Validation Error, ${error.message}`)
    }
}

export const SSLService = {
    sslPaymentInit,
    validatePayment
}