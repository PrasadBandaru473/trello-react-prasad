import { API_KEY, TOKEN } from "@/apiClient";
import { Card } from "@/Interfaces";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

type EntityType = "Cards";

export const CardsApi = createApi({
  reducerPath: "cardsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://api.trello.com/1/",
  }),
  tagTypes: ["Cards"],

  endpoints: (builder) => ({
    getAllCards: builder.query<
      Card[],
      { listId: string | undefined; type: EntityType }
    >({
      query: ({ listId }) => ({
        url: `lists/${listId}/cards?fields=id,name,idList,closed`,
        params: {
          key: API_KEY,
          token: TOKEN,
        },
      }),
    }),

    createCard: builder.mutation<
      Card,
      {
        url: string;
        listId: string | undefined;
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

      async onQueryStarted({ listId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            CardsApi.util.updateQueryData(
              "getAllCards",
              { listId: listId, type: "Cards" },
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

    updateCardName: builder.mutation({
      query: ({ cardId, newName }: { cardId: string; newName: string }) => ({
        url: `cards/${cardId}`,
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

export const { useGetAllCardsQuery, useCreateCardMutation, useUpdateCardNameMutation } = CardsApi;
