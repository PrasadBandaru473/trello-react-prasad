import { configureStore } from "@reduxjs/toolkit";
import { BoardsApi } from "./components/features/BoardsApiSlice";
import { ListsApi } from "./components/features/ListsApiSlice";
import { CardsApi } from "./components/features/CardsApiSlice";
import { ChecklistsApi } from "./components/features/ChecklistApiSlice";

export default configureStore({
  reducer: {
    [BoardsApi.reducerPath]: BoardsApi.reducer,
    [ListsApi.reducerPath]: ListsApi.reducer,
    [CardsApi.reducerPath]: CardsApi.reducer,
    [ChecklistsApi.reducerPath]: ChecklistsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(BoardsApi.middleware)
      .concat(ListsApi.middleware)
      .concat(CardsApi.middleware)
      .concat(ChecklistsApi.middleware),
});
