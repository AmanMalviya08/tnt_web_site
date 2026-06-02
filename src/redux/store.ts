import { configureStore } from "@reduxjs/toolkit";
import cartSlice, { hydrateCart } from "./features/cartSlice";
import productSlice from "./features/productSlice";
import blogSlice from "./features/blogSlice";
import companySlice from './features/companySlice'
import PlaceSlice from './features/placeSlice'
import WishlistWorking from './features/WishlistWorking'
import reviewSlice from './features/reviewSlice'
import reviewGtSlice from './features/reviewGT'
import homeSlice from './features/homeSlice'
import aboutSlice from './features/aboutSlice';
import placeDetailSlice from './features/placeDetailSlice'
import groupTour from './features/groupTours';
import groupTourDetails from './features/groupToursDetail';
import benefitsReducer from './features/benefitsSlice';


import { tokenExpirationMiddleware } from "./MiddleWare/tokenExpire";
const store = configureStore({
   reducer: {
      company: companySlice,
      products: productSlice,
      cart: cartSlice,
      wishlist: WishlistWorking,
      blog: blogSlice,
      places: PlaceSlice,
      review: reviewSlice,
      reviewGT: reviewGtSlice,
      home: homeSlice,
      about: aboutSlice,
      placeDetail: placeDetailSlice,
      groupTours: groupTour,
      groupTourDetails: groupTourDetails,
      benefits: benefitsReducer
   },
   middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(tokenExpirationMiddleware),
});

store.dispatch(hydrateCart());
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export default store;
