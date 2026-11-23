export interface Meta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface ApiResponse<T> {
  StatusCode: number;
  success: boolean;
  message: string;
  meta?: Meta;
  data: T;
}

export type Role = "SUPER_ADMIN" | "ADMIN" | "USER" | "GUIDE";

export interface AuthProvider {
  provider: "google" | "credentials";
  providerId: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  picture?: string;
  address?: string;
  isActive?: string;
  isVerified?: boolean;
  role: Role;
  auths: AuthProvider[];
  createdAt?: string;
}

export interface Division {
  _id: string;
  name: string;
  slug: string;
  thumbnail?: string;
  description?: string;
}

export interface TourType {
  _id: string;
  name: string;
}

export interface Tour {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  images?: string[];
  location?: string;
  costFrom?: number;
  startDate?: string;
  endDate?: string;
  departureLocation?: string;
  arrivalLocation?: string;
  included?: string[];
  excluded?: string[];
  amenities?: string[];
  tourPlan?: string[];
  maxGuest?: number;
  minAge?: number;
  division: string;
  tourType: string;
  createdAt?: string;
}

export interface BookingResult {
  paymentUrl?: string;
  booking: { _id: string };
}
