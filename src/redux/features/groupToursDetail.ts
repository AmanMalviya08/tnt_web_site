import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

interface PackageData {
  _id: string;
  tourName: string;
  tourCategory: string;
  cityId: string | null | {
    _id: string;
    cityName: string;
    stateId: string;
    countryId: string;
    cityCode: string;
    shortDescription: string;
    detailDescription: string;
    bestTimeToVisit: string;
    popularFor: string[];
    cityCoverImg: string;
    galleryImages: string[];
    videoLink: string;
    latitude: number;
    longitude: number;
    pinCode: string;
    nearestAirport: string;
    nearestRailwayStation: string;
    localTransportOptions: string[];
    emergencyContactNumbers: string[];
    slug: string;
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string[];
    isDisabled: boolean;
    createdAt: string;
    updatedAt: string;
    id: string;
  };
  coverImage: string;
  durationInDays: number;
  startDate: string;
  endDate: string;
  transportType: string;
  perPersonCost: number;
  bookedSeats: number;
  remainingSeats: number;
  totalSeats: number;
  inclusions: string[];
  exclusions: string[];
  galleryImages: string[];
  guideName: string;
  seatsPerRow: number;
  isActive: boolean;
  isDisabled: boolean;
  isFeatured: boolean;
  meetingPoint: string | string[];
  dropPoint: string;
  pickupTime: string;
  pickupPoint?: string;
  slug: string;
  status: string;
  basePricePerPerson: number;
  tourCode: string;
  tourPlaces: string[];
  createdAt: string;
  updatedAt: string;
  packageId: string;
  metaDescription: string;
  metaTitle: string;
  description?: string;
  lowerSeats?: any[];
  upperSeats?: any[];
  lowerSeatsPerRow?: number;
  upperSeatsPerRow?: number;
  totalLowerSeats?: number;
  totalUpperSeats?: number;
  bookedSeatNumbers?: string[];
  seats?: any[];
  // Add ratings if they exist in API response
  ratings?: {
    averageRating: number;
    totalReviews: number;
    location?: number;
    price?: number;
    services?: number;
  };
  childPrice: number;
  customAddOns: any[];
  optionalAddOns?: any[];
  groupDiscounts?: any[];
  bestSeason?: string;
  insuranceOptions?: string;
  tagline?: string;
  itinerary?: any[];
  highlights?: string[];
  taxPercent?: number;
  totalBookings?: number | null;
  packageIdUnique?: string;
  currency?: string;
}


interface PackageState {
  data: PackageData | null;
  loading: boolean;
  error: string | null;
}

const initialState: PackageState = {
  data: null,
  loading: false,
  error: null,
};

const BASE_URL = import.meta.env.VITE_BASE_URL
export const fetchPackageById = createAsyncThunk(
  "package/fetchById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${BASE_URL}tours/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      }
      );
      return response.data.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch tour details"
      );
    }
  }
);

const packageSlice = createSlice({
  name: "package",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPackageById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPackageById.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchPackageById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default packageSlice.reducer;