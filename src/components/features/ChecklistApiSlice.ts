import { API_KEY, TOKEN } from "@/apiClient";
import { Checklist, ChecklistItem } from "@/Interfaces";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

type EntityType = "Checklists";

export const ChecklistsApi = createApi({
  reducerPath: "checklistApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://api.trello.com/1/",
  }),

  tagTypes: ["Checklists"],

  endpoints: (builder) => ({
    getAllChecklists: builder.query<
      Checklist[],
      { cardId: string | undefined; type: EntityType }
    >({
      query: ({ cardId }) => ({
        url: `cards/${cardId}/checklists`,
        params: {
          key: API_KEY,
          token: TOKEN,
        },
      }),
    }),

    createChecklist: builder.mutation<
      Checklist,
      {
        url: string;
        cardId: string | undefined;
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

      async onQueryStarted({ cardId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            ChecklistsApi.util.updateQueryData(
              "getAllChecklists",
              { cardId: cardId, type: "Checklists" },
              (draft) => {
                draft?.push(data);
              }
            )
          );
        } catch (err) {
          console.error("Failed to create checklist:", err);
        }
      },
    }),

    createCheckitem: builder.mutation<
      ChecklistItem,
      {
        url: string;
        checklistId: string | undefined;
        cardId: string | undefined;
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

      async onQueryStarted(
        { cardId, checklistId },
        { dispatch, queryFulfilled }
      ) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            ChecklistsApi.util.updateQueryData(
              "getAllChecklists",
              { cardId: cardId, type: "Checklists" },
              (draft) => {
                const checklistIndex = draft.findIndex(
                  (checklist) => checklist.id === checklistId
                );
                draft[checklistIndex].checkItems.push(data);
              }
            )
          );
        } catch (err) {
          console.error("Failed to create checklist:", err);
        }
      },
    }),

    deleteChecklist: builder.mutation({
      query: ({
        checklistId,
        cardId,
      }: {
        checklistId: string;
        cardId: string | undefined;
      }) => ({
        url: `cards/${cardId}/checklists/${checklistId}`,
        method: "DELETE",
        params: {
          key: API_KEY,
          token: TOKEN,
        },
      }),

      async onQueryStarted(
        { checklistId, cardId },
        { dispatch, queryFulfilled }
      ) {
        const patchResult = dispatch(
          ChecklistsApi.util.updateQueryData(
            "getAllChecklists",
            { cardId: cardId, type: "Checklists" },
            (draft) => {
              const index = draft?.findIndex(
                (checklist) => checklistId === checklist.id
              );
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

    updateChecklistName: builder.mutation({
      query: ({
        checklistId,
        newName,
      }: {
        checklistId: string;
        cardId: string | undefined;
        newName: string;
      }) => ({
        url: `checklists/${checklistId}`,
        method: "PUT",
        params: {
          name: newName,
          key: API_KEY,
          token: TOKEN,
        },
      }),

      async onQueryStarted(
        { checklistId, cardId, newName },
        { dispatch, queryFulfilled }
      ) {
        dispatch(
          ChecklistsApi.util.updateQueryData(
            "getAllChecklists",
            { cardId: cardId, type: "Checklists" },
            (draft) => {
              const index = draft?.findIndex(
                (checklist) => checklist.id === checklistId
              );
              if (index >= 0) {
                draft[index].name = newName;
              }
            }
          )
        );
        try {
          await queryFulfilled;
        } catch (err) {
          console.error("Failed to delete list:", err);
        }
      },
    }),

    deleteCheckitem: builder.mutation({
      query: ({
        checklistId,
        checkitemId,
      }: {
        checklistId: string;
        checkitemId: string;
        cardId: string | undefined;
      }) => ({
        url: `checklists/${checklistId}/checkItems/${checkitemId}`,
        method: "DELETE",
        params: {
          key: API_KEY,
          token: TOKEN,
        },
      }),

      async onQueryStarted(
        { checklistId, cardId, checkitemId },
        { dispatch, queryFulfilled }
      ) {
        const patchResult = dispatch(
          ChecklistsApi.util.updateQueryData(
            "getAllChecklists",
            { cardId: cardId, type: "Checklists" },
            (draft) => deleteCheckitem(draft, checklistId, checkitemId)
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

    updateCheckitem: builder.mutation({
      query: ({
        checklistId,
        itemId,
        cardId,
        property,
        value,
      }: {
        itemId: string;
        checklistId: string;
        cardId: string | undefined;
        property: "name" | "state";
        value: string;
      }) => ({
        url: `cards/${cardId}/checklist/${checklistId}/checkItem/${itemId}`,
        method: "PUT",
        params: {
          [property]: value,
          key: API_KEY,
          token: TOKEN,
        },
      }),

      async onQueryStarted(
        { checklistId, cardId, value, itemId, property },
        { dispatch, queryFulfilled }
      ) {
        dispatch(
          ChecklistsApi.util.updateQueryData(
            "getAllChecklists",
            { cardId: cardId, type: "Checklists" },
            (draft) =>
              updateDetails(draft, checklistId, itemId, property, value)
          )
        );
        try {
          await queryFulfilled;
        } catch (err) {
          console.error("Failed to delete list:", err);
        }
      },
    }),
  }),
});

export const {
  useGetAllChecklistsQuery,
  useCreateChecklistMutation,
  useDeleteChecklistMutation,
  useUpdateChecklistNameMutation,
  useCreateCheckitemMutation,
  useDeleteCheckitemMutation,
  useUpdateCheckitemMutation,
} = ChecklistsApi;

function updateDetails(
  draft: Checklist[],
  checklistId: string,
  itemId: string,
  property: "name" | "state",
  value: string
) {
  const checklist = draft?.find((checklist) => checklist.id === checklistId);
  if (!checklist) {
    return;
  }
  const checkItemIndex = checklist.checkItems.findIndex(
    (item) => item.id === itemId
  );
  if (checkItemIndex >= 0) {
    if (property === "name") {
      console.log(value);
      checklist.checkItems[checkItemIndex][property] = value;
    } else if (value === "complete" || value === "incomplete") {
      checklist.checkItems[checkItemIndex][property] = value;
    }
  }
}

function deleteCheckitem(
  draft: Checklist[],
  checklistId: string,
  checkitemId: string
) {
  const checklist = draft?.find((checklist) => checklist.id === checklistId);
  if (!checklist) {
    return;
  }
  const checkItemIndex = checklist.checkItems.findIndex(
    (item) => item.id === checkitemId
  );
  if (checkItemIndex >= 0) {
    checklist.checkItems.splice(checkItemIndex, 1);
  }
}
