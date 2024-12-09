import { configureStore } from "@reduxjs/toolkit";
import { trelloApi } from "./components/features/apiSlice";

export default configureStore({
  reducer: {
    [trelloApi.reducerPath]: trelloApi.reducer,
    Boards: () => {},
    Lists: () => {},
    Cards: () => {},
    Checklists: () => {},
    CheckItems: () => {},
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(trelloApi.middleware),
});
