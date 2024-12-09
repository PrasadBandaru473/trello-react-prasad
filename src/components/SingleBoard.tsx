/* eslint-disable react-hooks/rules-of-hooks */
import { useEffect, useMemo, useReducer, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Board,
  customDispatch,
  disableButtonsReducer,
  List,
} from "../Interfaces";
import { Skeleton } from "./ui/skeleton";
import { Separator } from "./ui/separator";
import { Button } from "./ui/button";
import { ToastDestructive } from "./Toast";
import { OpenCheckListPopUpProvider } from "./CheckListPopProvider";
import { Plus } from "lucide-react";
import {
  useCreateListMutation,
  useDeleteListMutation,
  useGetAllListsQuery,
  useToggleCloseListMutation,
} from "./features/ListsApiSlice";
import {
  useToggleCloseBoardMutation,
  useUpdateBoardNameMutation,
} from "./features/BoardsApiSlice";
import SingleList from "@/components/SingleList";
import useFetchData from "@/useFetchData";
import Loading from "./Loading";
import CreatePopOver from "./CreatePopOver";
import ModifyName from "./ModifyName";
import ClosedElementsPopUp from "./ClosedElementsPopUp";
import CheckListPopUp from "./CheckListPopUp";
import handleApiError from "@/HandleApiError";

const SingleBoard = () => {
  const boardId = useParams().boardId;
  if (!boardId) {
    return <div>No Lists Available</div>;
  }
  const boardURL = `boards/${boardId}?fields=name`;
  const {
    data: boardData,
    error: boardError,
    isLoading: boardLoading,
  } = useFetchData<Board>(boardURL);
  const { data, error, isLoading } = useGetAllListsQuery({
    boardId: boardId,
    type: "Lists",
  });
  const [createList] = useCreateListMutation();
  const [deleteList] = useDeleteListMutation();
  const [closeList] = useToggleCloseListMutation();
  const [closeBoard] = useToggleCloseBoardMutation();
  const [updateBoardName] = useUpdateBoardNameMutation();
  const [dataUpdatingError, setDataUpdatingError] = useState<Error | null>(
    null
  );
  const navigate = useNavigate();
  const errorToastShown = error || dataUpdatingError || boardError;

  const [showCreateButton, dispatchCreateButton] = useReducer(
    disableButtonsReducer,
    true
  );
  const setshowCreateButton = (disableButton: boolean) =>
    customDispatch(disableButton, dispatchCreateButton);

  const openLists = useMemo(
    () => (data ? data.filter((list) => !list.closed) : null),
    [data]
  );
  const closedLists = useMemo(
    () => (data ? data.filter((list) => list.closed) : null),
    [data]
  );

  useEffect(() => {
    document.title = boardData ? boardData.name : "Unknown board";
  }, [boardData]);

  return (
    <OpenCheckListPopUpProvider>
      <div className="mt-10 xl:max-w-7xl lg:max-w-4xl lg:w-screen  lg:px-10">
        <div className="flex justify-between">
          <h1 className="font-bold text-xl w-1/2">
            {boardLoading || isLoading ? (
              <Skeleton className="h-8 w-[250px]" />
            ) : (
              <ModifyName
                name={boardData?.name || ""}
                handleInputChange={handleBoardNameChange}
                classes="!text-3xl"
                textWidth={20}
                isFocus={false}
                children={""}
              />
            )}
          </h1>
          {closedLists?.length !== 0 && (
            <div>
              <ClosedElementsPopUp<List>
                handleReopen={(listId) => handleToggleCloseList(listId, false)}
                handleDelete={handleDeleteList}
                ElementArray={closedLists}
                heading="Closed Lists"
              />
            </div>
          )}
        </div>
        {isLoading ? (
          <Loading />
        ) : (
          <div className="">
            <div className="flex items-start gap-2 mt-5 overflow-x-scroll scrollbar-hide ">
              {openLists?.map((list) => {
                return (
                  <SingleList
                    key={list.id}
                    list={list}
                    handleCloseList={(listId) =>
                      handleToggleCloseList(listId, true)
                    }
                  />
                );
              })}

              <CreatePopOver
                handleCreate={handleCreateList}
                createButton={showCreateButton}
                setCreateButton={setshowCreateButton}
                label="List name"
                placeholder="Enter list name"
                buttonText="Create new list"
                children={
                  <div className="my-1 mx-3 text-sm  bg-primary text-secondary mt-5 rounded-md p-2 lg:min-w-56 h-fit flex gap-2 items-center">
                    <Plus />
                    <p className="font-bold">Add another List</p>
                  </div>
                }
              />
            </div>
            <Separator className="my-5" />
            <Button onClick={() => handleCloseBoard(boardId)}>
              Close Board
            </Button>
          </div>
        )}
      </div>
      <CheckListPopUp />
      <ToastDestructive errorMessage={errorToastShown} />
    </OpenCheckListPopUpProvider>
  );

  async function handleCreateList(listName: string) {
    const url = `boards/${boardId}/lists?name=${listName}&pos=bottom`;
    try {
      setshowCreateButton(true);
      await createList({
        url: url,
        boardId: boardId,
        type: "Lists",
      }).unwrap();
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setshowCreateButton(false);
    }
  }

  async function handleToggleCloseList(listId: string, isClosed: boolean) {
    try {
      await closeList({ boardId: boardId, listId: listId, isClosed: isClosed });
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }

  async function handleDeleteList(listId: string) {
    try {
      await deleteList({ boardId: boardId, listId: listId });
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }

  async function handleBoardNameChange(inputValue: string) {
    try {
      await updateBoardName({ boardId: boardId, newName: inputValue });
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }

  async function handleCloseBoard(boardId: string) {
    try {
      await closeBoard({ boardId: boardId, isClosed: true });
      navigate("/");
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }
};

export default SingleBoard;
