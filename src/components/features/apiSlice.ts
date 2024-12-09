import { API_KEY, TOKEN } from "@/apiClient";
import { Board } from "@/Interfaces";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

type EntityType = "Boards" | "Lists";

export const trelloApi = createApi({
  reducerPath: "trelloApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://api.trello.com/1/",
  }),
  tagTypes: ["Boards", "List"],

  endpoints: (builder) => ({
    getAllBoards: builder.query<Board[], { type: EntityType }>({
      query: () =>
        `members/me/boards?fields=name,id,closed&key=${API_KEY}&token=${TOKEN}`,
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
            trelloApi.util.updateQueryData(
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
          trelloApi.util.updateQueryData(
            "getAllBoards",
            { type: "Boards" },
            (draft) => {
              const index = draft?.findIndex((board) => board.id === boardId);
              console.log(index);
              if (index && index > -1) {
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
          trelloApi.util.updateQueryData(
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
  }),
});

export const {
  useGetAllBoardsQuery,
  useCreateBoardMutation,
  useDeleteBoardMutation,
  useToggleCloseBoardMutation,
} = trelloApi;
