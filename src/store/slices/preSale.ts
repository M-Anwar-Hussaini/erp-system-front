import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type PreSaleState = {
  preSaleID: string[];
};

const initialState: PreSaleState = {
  preSaleID: [],
};

const preSaleSlice = createSlice({
  name: "presale",
  initialState,
  reducers: {
    setPreSaleID: (state, action: PayloadAction<string>) => {
      state.preSaleID.push(action.payload);
    },
  },
});

export const { setPreSaleID } = preSaleSlice.actions;
export default preSaleSlice.reducer;
