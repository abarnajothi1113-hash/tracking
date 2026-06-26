import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import busReducer from "./busSlice";
import themeReducer from "./themeSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    bus: busReducer,
    theme: themeReducer,
  },
});

export default store;
