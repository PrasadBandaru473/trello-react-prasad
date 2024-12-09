import { API_KEY, TOKEN } from "@/apiClient";
import { Board } from "@/Interfaces";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

type EntityType = "Boards";

export const BoardsApi = createApi({
  reducerPath: "boardsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://api.trello.com/1/",
  }),
  tagTypes: ["Boards", "List"],

  endpoints: (builder) => ({
    getAllBoards: builder.query<Board[], { type: EntityType }>({
      query: () => ({
        url: `members/me/boards?fields=name,id,closed`,
        params: {
          key: API_KEY,
          token: TOKEN,
        },
      }),
    }),

    createBoard: builder.mutation<
      Board,
      {
        url: string;
        boardName: string;
        type: string;
      }
    >({
      query: ({
        url,
        boardName,
      }: {
        url: string;
        boardName: string;
        type: string;
      }) => ({
        url: url,
        method: "POST",
        params: {
          name: boardName,
          defaultLists: true,
          key: API_KEY,
          token: TOKEN,
        },
      }),

      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            BoardsApi.util.updateQueryData(
              "getAllBoards",
              {
                type: "Boards",
              },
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

    deleteBoard: builder.mutation({
      query: (boardId: string) => ({
        url: `boards/${boardId}`,
        method: "DELETE",
        params: {
          key: API_KEY,
          token: TOKEN,
        },
      }),

      async onQueryStarted(boardId, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          BoardsApi.util.updateQueryData(
            "getAllBoards",
            { type: "Boards" },
            (draft) => {
              const index = draft?.findIndex((board) => board.id === boardId);
              console.log(index);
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
          console.error("Failed to delete board:", err);
        }
      },
    }),

    toggleCloseBoard: builder.mutation({
      query: ({
        boardId,
        isClosed,
      }: {
        boardId: string;
        isClosed: boolean;
      }) => ({
        url: `boards/${boardId}`,
        method: "PUT",
        params: {
          closed: isClosed,
          key: API_KEY,
          token: TOKEN,
        },
      }),
      async onQueryStarted(
        { boardId, isClosed },
        { dispatch, queryFulfilled }
      ) {
        const patchResult = dispatch(
          BoardsApi.util.updateQueryData(
            "getAllBoards",
            { type: "Boards" },
            (draft) => {
              const resultBoard = draft?.find((board) => board.id === boardId);
              if (resultBoard) {
                resultBoard.closed = isClosed;
              }
            }
          )
        );
        try {
          await queryFulfilled;
        } catch (error) {
          patchResult.undo();
          console.log("Error updating board", error);
        }
      },
    }),

    updateBoardName: builder.mutation({
      query: ({
        boardId,
        newName,
      }: {
        boardId: string | undefined;
        newName: string;
      }) => ({
        url: `boards/${boardId}`,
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
  useGetAllBoardsQuery,
  useCreateBoardMutation,
  useDeleteBoardMutation,
  useToggleCloseBoardMutation,
  useUpdateBoardNameMutation,
} = BoardsApi;
