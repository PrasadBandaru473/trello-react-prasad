import { API_KEY, TOKEN } from "@/apiClient";
import { List } from "@/Interfaces";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

type EntityType = "Lists";

export const ListsApi = createApi({
  reducerPath: "listsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://api.trello.com/1/",
  }),
  tagTypes: ["Lists"],

  endpoints: (builder) => ({
    getAllLists: builder.query<
      List[],
      { boardId: string | undefined; type: EntityType }
    >({
      query: ({ boardId }) => ({
        url: `boards/${boardId}/lists?filter=all`,
        params: {
          key: API_KEY,
          token: TOKEN,
        },
      }),
    }),

    createList: builder.mutation<
      List,
      {
        url: string;
        boardId: string | undefined;
        type: string;
      }
    >({
      query: ({ url }: { url: string; type: string }) => ({
        url: url,
        method: "POST",
        params: {
          key: API_KEY,
          token: TOKEN,
        },
      }),

      async onQueryStarted({ boardId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            ListsApi.util.updateQueryData(
              "getAllLists",
              { boardId: boardId, type: "Lists" },
              (draft) => {
                draft?.push(data);
              }
            )
          );
        } catch (err) {
          console.error("Failed to create board:", err);
        }
      },
    }),

    deleteList: builder.mutation({
      query: ({ listId }: { listId: string; boardId: string | undefined }) => ({
        url: `Lists/${listId}`,
        method: "DELETE",
        params: {
          key: API_KEY,
          token: TOKEN,
        },
      }),

      async onQueryStarted({ listId, boardId }, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          ListsApi.util.updateQueryData(
            "getAllLists",
            { boardId: boardId, type: "Lists" },
            (draft) => {
              const index = draft?.findIndex((list) => list.id === listId);
              if (index >= 0) {
                draft?.splice(index, 1);
              }
            }
          )
        );
        try {
          await queryFulfilled;
        } catch (err) {
          patchResult.undo();
          console.error("Failed to delete list:", err);
        }
      },
    }),

    toggleCloseList: builder.mutation({
      query: ({
        listId,
        isClosed,
      }: {
        listId: string;
        boardId: string | undefined;
        isClosed: boolean;
      }) => ({
        url: `lists/${listId}`,
        method: "PUT",
        params: {
          closed: isClosed,
          key: API_KEY,
          token: TOKEN,
        },
      }),
      async onQueryStarted(
        { listId, boardId, isClosed },
        { dispatch, queryFulfilled }
      ) {
        const patchResult = dispatch(
          ListsApi.util.updateQueryData(
            "getAllLists",
            { boardId: boardId, type: "Lists" },
            (draft) => {
              const resultList = draft?.find((list) => list.id === listId);
              if (resultList) {
                resultList.closed = isClosed;
              }
            }
          )
        );
        try {
          await queryFulfilled;
        } catch (error) {
          patchResult.undo();
          console.log("Error updating list", error);
        }
      },
    }),

    updateListName: builder.mutation({
      query: ({ listId, newName }: { listId: string; newName: string }) => ({
        url: `lists/${listId}`,
        method: "PUT",
        params: {
          name: newName,
          key: API_KEY,
          token: TOKEN,
        },
      }),
    }),
  }),
});

export const {
  useGetAllListsQuery,
  useCreateListMutation,
  useDeleteListMutation,
  useToggleCloseListMutation,
  useUpdateListNameMutation,
} = ListsApi;
