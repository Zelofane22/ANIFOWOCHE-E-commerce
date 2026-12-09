import apiClient from "./axios.js";

export const validateCoupon = (code, productIds = []) =>
  apiClient
    .post("/promotions/coupons/validate/", { code, product_ids: productIds })
    .then((res) => res.data);
