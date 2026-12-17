import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isLoggedIn: false,
  authLoading: true,
  userName: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthState(state, action) {
      state.isLoggedIn = action.payload.isLoggedIn;
      state.authLoading = action.payload.authLoading ?? false;
      if (action.payload.userName !== undefined) {
        state.userName = action.payload.userName;
      }
    },
    logoutSuccess(state) {
      state.isLoggedIn = false;
      state.authLoading = false;
      state.userName = null;
    },
  },
});

export const { setAuthState, logoutSuccess } = authSlice.actions;
export default authSlice.reducer;
