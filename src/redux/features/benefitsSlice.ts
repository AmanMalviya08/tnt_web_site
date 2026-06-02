import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_BASE_URL;

export const fetchBenefits = createAsyncThunk(
    "benefits/fetchBenefits",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(`${BASE_URL}benefits`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
            });
            return response?.data?.data || [];
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || "Failed to fetch benefits"
            );
        }
    }
);

interface BenefitItem {
    _id: string;
    title: string;
    points: string[];
    isActive: boolean;
    isDisabled: boolean;
    createdAt: string;
    updatedAt: string;
}

interface BenefitsState {
    data: BenefitItem[];
    loading: boolean;
    error: string | null;
}

const initialState: BenefitsState = {
    data: [],
    loading: false,
    error: null,
};

const benefitsSlice = createSlice({
    name: "benefits",
    initialState,
    reducers: {
        clearBenefits: (state) => {
            state.data = [];
            state.error = null;
            state.loading = false;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchBenefits.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchBenefits.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchBenefits.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    },
});

export const { clearBenefits } = benefitsSlice.actions;
export default benefitsSlice.reducer;
