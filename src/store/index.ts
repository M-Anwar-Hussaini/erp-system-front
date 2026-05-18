import { configureStore } from "@reduxjs/toolkit";
import sellReducer from "./slices/sellSlice";
import currencyRateReducer from "./slices/currencyRate";
import presaleReducer from "./slices/preSale";

export const store = configureStore({
  reducer: {
    sell: sellReducer,
    currencyRate: currencyRateReducer,
    presale: presaleReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
