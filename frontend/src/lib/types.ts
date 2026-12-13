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

/** Roles the backend allows on admin routes such as /stats. */
export const isAdminRole = (role?: Role) => role === "ADMIN" || role === "SUPER_ADMIN";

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

// ---- Admin stats (/stats/*) ----

/** A `$group` result row: `_id` is the grouped value (role, status, name...). */
export interface GroupCount {
  _id: string | null;
  count: number;
}

interface TopTour {
  _id: string;
  bookingCount: number;
  tour: { title: string; slug: string };
}

export interface UserStats {
  totalUsers: number;
  totalActiveUsers: number;
  totalInActiveUsers: number;
  totalBlockedUsers: number;
  newUsersInLast7Days: number;
  newUsersInLast30Days: number;
  usersByRole: GroupCount[];
}

export interface TourStats {
  totalTour: number;
  totalTourByTourType: GroupCount[];
  avgTourCost: { avgCostFrom: number }[];
  totalTourByDivision: GroupCount[];
  totalHighestBookedTour: TopTour[];
}

export interface BookingStats {
  totalBooking: number;
  totalBookingByStatus: GroupCount[];
  bookingsPerTour: TopTour[];
  avgGuestCountPerBooking: number;
  bookingsLast7Days: number;
  bookingsLast30Days: number;
  totalBookingByUniqueUsers: number;
}

export interface PaymentStats {
  totalPayment: number;
  totalPaymentByStatus: GroupCount[];
  totalRevenue: { totalRevenue: number }[];
  avgPaymentAmount: { avgPaymentAMount: number }[];
  paymentGatewayData: GroupCount[];
}

// ---- Admin lists ----

export type BookingStatus = "PENDING" | "CANCEL" | "COMPLETE" | "FAILED";
export type PaymentStatus = "PAID" | "UNPAID" | "CANCELLED" | "FAILED" | "REFUNDED";
export type AccountStatus = "ACTIVE" | "INACTIVE" | "BLOCKED";

export const BOOKING_STATUSES: BookingStatus[] = ["PENDING", "COMPLETE", "CANCEL", "FAILED"];
export const PAYMENT_STATUSES: PaymentStatus[] = ["PAID", "UNPAID", "CANCELLED", "FAILED", "REFUNDED"];
export const ACCOUNT_STATUSES: AccountStatus[] = ["ACTIVE", "INACTIVE", "BLOCKED"];
export const ROLES: Role[] = ["USER", "GUIDE", "ADMIN", "SUPER_ADMIN"];

/** A populated reference can be missing if the referenced document was deleted. */
export interface AdminBooking {
  _id: string;
  user: { _id: string; name: string; email: string; phone?: string } | null;
  tour: { _id: string; title: string; slug: string; costFrom?: number } | null;
  payment: { _id: string; status: PaymentStatus; amount: number; transactionId: string; invoiceUrl?: string } | null;
  guestCount: number;
  status: BookingStatus;
  createdAt: string;
}

export interface AdminPayment {
  _id: string;
  transactionId: string;
  amount: number;
  status: PaymentStatus;
  invoiceUrl?: string;
  createdAt: string;
  booking: {
    _id: string;
    status: BookingStatus;
    guestCount: number;
    user: { _id: string; name: string; email: string } | null;
    tour: { _id: string; title: string; slug: string } | null;
  } | null;
}

export interface AdminUser extends User {
  isDeleted?: boolean;
}
