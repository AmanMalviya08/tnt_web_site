/**
 * Type definitions for Tour Package
 * Complete data structure matching backend API
 */

export interface CityInfo {
  _id: string;
  cityName: string;
  stateId: string;
  countryId: string;
  cityCode: string;
}

export interface CustomAddOn {
  name: string;
  description: string;
  price: number;
  optional?: boolean;
}

export interface GroupDiscount {
  minPersons: number;
  discountPercent: number;
}

export interface PlaceInfo {
  _id: string;
  placeName?: string;
}

export interface MealInfo {
  mealType?: string;
}

export interface ItineraryDay {
  dayNumber: number;
  dayTitle: string;
  description: string;
  hotelDetails: string;
  mealsIncluded: MealInfo[];
  placeIds: PlaceInfo[];
  transportInfo: string;
}

export interface Rating {
  averageRating: number;
  location: number;
  price: number;
  services: number;
  totalReviews: number;
}

export interface TourPackage {
  _id: string;
  id: string;
  packageIdUnique: string;
  packageName: string;
  packageType: string;
  category: string;
  tagline: string;
  metaTitle: string;
  metaDescription: string;
  
  // Pricing
  basePricePerPerson: number;
  childPrice: number;
  currency: string;
  taxPercent: number;
  
  // Duration
  durationDays: number;
  durationNights: number;
  
  // Transport & Logistics
  transportType: string;
  pickupPoint: string;
  dropPoint: string;
  
  // Content
  coverImage: string;
  galleryImages: string[];
  videoLink: string;
  
  // Inclusions/Exclusions
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  
  // Add-ons & Options
  customAddOns: CustomAddOn[];
  optionalAddOns: CustomAddOn[];
  groupDiscounts: GroupDiscount[];
  insuranceOptions: string;
  
  // Itinerary
  itinerary: ItineraryDay[];
  
  // Availability & Status
  bestSeason: string;
  status: string;
  isDisabled: boolean;
  isFeatured: boolean;
  
  // Locations
  cityIds: CityInfo[];
  
  // Ratings & Reviews
  ratings: Rating;
  
  // Meta
  slug: string;
  totalBookings: number | null;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

// For partial/optional responses
export type PartialTourPackage = Partial<TourPackage>;
