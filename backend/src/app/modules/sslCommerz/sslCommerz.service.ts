import { envVars } from "../../config/env";
import { ISSLCommerz } from "./sslCommerz.interface";

const sslPaymentInit = (payload: ISSLCommerz) => {
    const data = {
        store_id: envVars.SSL.SSL_STORE_ID,
        store_pass: envVars.SSL.SSL_STORE_PASS,
        total_amount: payload.amount,
        currency: 'BDT',
        tran_id: payload.transactionId,
        success_url: envVars.SSL.SSL_SUCCESS_BACKEND_URL,
        fail_url: envVars.SSL.SSL_FAIL_BACKEND_URL,
        cancel_url: envVars.SSL.SSL_CANCEL_BACKEND_URL,
        // ipn_url: "http://localhost:3030/ipn",
        shipping_method:
        product_name: 
        product_category:
        product_profile:
        cus_name:
        cus_email:
        cus_add1:
        cus_add2:
        cus_city:
        cus_state:
        
    }
}