import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type SellState = {
  isOpenChooseProduct: boolean;
};

const initialState: SellState = {
  isOpenChooseProduct: false,
};

const sellSlice = createSlice({
  name: "sell",
  initialState,
  reducers: {
    setIsOpenChooseProduct: (state, action: PayloadAction<boolean>) => {
      state.isOpenChooseProduct = action.payload;
    },
  },
});

export const { setIsOpenChooseProduct } = sellSlice.actions;
export default sellSlice.reducer;
