import apiClient from "../axios.js";
import { fetchAllPages } from "./paginate.js";

export const getSellerPromotions = () => fetchAllPages("/seller/promotions/");

export const createSellerPromotion = (data) =>
  apiClient.post("/seller/promotions/", data).then((res) => res.data);

export const updateSellerPromotion = (id, data) =>
  apiClient.patch(`/seller/promotions/${id}/`, data).then((res) => res.data);

export const deleteSellerPromotion = (id) =>
  apiClient.delete(`/seller/promotions/${id}/`).then((res) => res.data);

export const getSellerCoupons = () => fetchAllPages("/seller/coupons/");

export const createSellerCoupon = (data) =>
  apiClient.post("/seller/coupons/", data).then((res) => res.data);

export const updateSellerCoupon = (id, data) =>
  apiClient.patch(`/seller/coupons/${id}/`, data).then((res) => res.data);

export const deleteSellerCoupon = (id) =>
  apiClient.delete(`/seller/coupons/${id}/`).then((res) => res.data);
