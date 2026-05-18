import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type CurrencyRateState = {
  currencyRate1: number;
  currencyRate2: number;
  currencyRate3: number;
  currencyRate4: number;
  currencyRate5: number;
  currencyRate6: number;
};

const initialState: CurrencyRateState = {
  currencyRate1: 1,
  currencyRate2: 66,
  currencyRate3: 0,
  currencyRate4: 0,
  currencyRate5: 0,
  currencyRate6: 0,
};

const currencyRateSlice = createSlice({
  name: "currencyRate",
  initialState,
  reducers: {
    setCurrencyRate1: (state, action: PayloadAction<number>) => {
      state.currencyRate1 = action.payload;
    },
    setCurrencyRate2: (state, action: PayloadAction<number>) => {
      state.currencyRate2 = action.payload;
    },
    setCurrencyRate3: (state, action: PayloadAction<number>) => {
      state.currencyRate3 = action.payload;
    },
    setCurrencyRate4: (state, action: PayloadAction<number>) => {
      state.currencyRate4 = action.payload;
    },
    setCurrencyRate5: (state, action: PayloadAction<number>) => {
      state.currencyRate5 = action.payload;
    },
    setCurrencyRate6: (state, action: PayloadAction<number>) => {
      state.currencyRate6 = action.payload;
    },
  },
});

export const {
  setCurrencyRate1,
  setCurrencyRate2,
  setCurrencyRate3,
  setCurrencyRate4,
  setCurrencyRate5,
  setCurrencyRate6,
} = currencyRateSlice.actions;

export default currencyRateSlice.reducer;
