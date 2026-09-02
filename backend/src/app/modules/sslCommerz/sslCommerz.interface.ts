export interface ISSLCommerz {
  amount: number;
  transactionId: string;
  name: string;
  email: string;
  phoneNumber: string;
  address: string;
}

export interface ISSLCommerzPaymentResponse {
  status?: string;
  tran_date?: string;
  tran_id?: string;
  val_id?: string;
  amount?: string;
  store_amount?: string;
  currency?: string;
  bank_tran_id?: string;
  card_type?: string;
  card_no?: string;
  card_issuer?: string;
  card_brand?: string;
  card_issuer_country?: string;
  card_issuer_country_code?: string;
  verify_sign?: string;
  verify_key?: string;
  risk_title?: string;
  risk_level?: string;
  APIConnect?: string;
  validated_on?: string;
  gw_version?: string;
  [key: string]: any;
}

export interface ISSLCommerzCallback {
  transactionId: string;
  amount: number;
  status: "success" | "fail" | "cancel";
}

