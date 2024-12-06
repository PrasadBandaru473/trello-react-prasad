import { useState, useEffect, useMemo, useReducer, Reducer } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ActionTypes,
  Board,
  ButtonsAction,
  ButtonsState,
  disableButtonsReducer,
  initialButtonsState,
  List,
} from "../Interfaces";
import { Skeleton } from "./ui/skeleton";
import { Separator } from "./ui/separator";
import { Button } from "./ui/button";
import { ToastDestructive } from "./Toast";
import { OpenCheckListPopUpProvider } from "./CheckListPopProvider";
import { Plus } from "lucide-react";
import updateData from "../updateData";
import SingleList from "@/components/SingleList";
import useFetchData from "@/useFetchData";
import Loading from "./Loading";
import CreatePopOver from "./CreatePopOver";
import ModifyName from "./ModifyName";
import ClosedElementsPopUp from "./ClosedElementsPopUp";
import deleteElement from "../deleteElement";
import CheckListPopUp from "./CheckListPopUp";
import handleApiError from "@/HandleApiError";
import apiClient from "@/apiClient";

const SingleBoard = () => {
  const boardId = useParams().boardId;
  const ListURL = `boards/${boardId}/lists?filter=all`;
  const boardURL = `boards/${boardId}?fields=name`;
  const {
    data: boardData,
    error: boardError,
    isLoading: boardLoading,
  } = useFetchData<Board>(boardURL);
  const { data, error, isLoading, setData } = useFetchData<List[]>(ListURL);
  const openLists = useMemo(
    () => (data ? data.filter((list) => !list.closed) : null),
    [data]
  );
  const closedLists = useMemo(
    () => (data ? data.filter((list) => list.closed) : null),
    [data]
  );
  const [state, dispatch] = useReducer<Reducer<ButtonsState, ButtonsAction>>(
    disableButtonsReducer,
    initialButtonsState
  );
  const { showCreateButton, showAllButtons } = state;
  const setshowCreateButton = (disableButton: boolean) =>
    dispatch({
      type: ActionTypes.SHOW_CREATE_BUTTON,
      payload: disableButton,
    });
  const setShowAllButtons = (disableButton: boolean) =>
    dispatch({ type: ActionTypes.SHOW_ALL_BUTTONS, payload: disableButton });
  const [dataUpdatingError, setDataUpdatingError] = useState<Error | null>(
    null
  );
  const navigate = useNavigate();
  const errorToastShown = error || dataUpdatingError || boardError;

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
                buttonsDisbaled={showAllButtons}
                handleReopen={handleReopenList}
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
                    handleCloseList={handleCloseList}
                    buttonsDisbaled={showAllButtons}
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
            <Button
              onClick={() => boardId && handleCloseBoard(boardId)}
              disabled={showAllButtons}
            >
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
      const response = await apiClient.post<List>(url);
      const newLists = [...(data ? data : []), response.data];
      setData(newLists);
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setshowCreateButton(false);
    }
  }

  async function handleCloseList(listId: string) {
    try {
      setShowAllButtons(true);
      const response = await updateData(`lists/${listId}`, {
        closed: true,
      });
      if (response) {
        const newData = data
          ? [...data.map((list) => (listId === list.id ? response : list))]
          : null;
        setData(newData);
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setShowAllButtons(false);
    }
  }

  async function handleDeleteList(listId: string) {
    try {
      setShowAllButtons(true);
      const url = `Lists/${listId}`;
      const response = await deleteElement(url);
      if (response === 200) {
        setData(data ? data.filter((list) => listId !== list.id) : null);
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setShowAllButtons(false);
    }
  }

  async function handleReopenList(listId: string) {
    try {
      setShowAllButtons(true);
      const response = await updateData(`Lists/${listId}`, {
        closed: false,
      });
      if (response) {
        const newData = data
          ? [...data.map((list) => (listId === list.id ? response : list))]
          : null;
        setData(newData);
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setShowAllButtons(false);
    }
  }

  async function handleCloseBoard(boardId: string) {
    try {
      setShowAllButtons(true);
      const response = await updateData(`boards/${boardId}`, {
        closed: true,
      });
      if (response) {
        navigate("/");
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setShowAllButtons(false);
    }
  }

  async function handleBoardNameChange(inputValue: string) {
    try {
      await updateData(`boards/${boardId}`, {
        name: inputValue,
      });
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }
};

export default SingleBoard;
