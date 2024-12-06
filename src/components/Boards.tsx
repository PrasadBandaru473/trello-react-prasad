import { Reducer, useEffect, useMemo, useReducer, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, User } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { ToastDestructive } from "./Toast";
import {
  ActionTypes,
  Board,
  ButtonsAction,
  ButtonsState,
  disableButtonsReducer,
  initialButtonsState,
} from "../Interfaces";
import Loading from "@/components/Loading";
import useFetchData from "@/useFetchData";
import CreatePopOver from "./CreatePopOver";
import ClosedElementsPopUp from "./ClosedElementsPopUp";
import updateData from "../updateData";
import deleteElement from "../deleteElement";
import handleApiError from "@/HandleApiError";
import apiClient from "@/apiClient";

const Boards = () => {
  const { data, error, isLoading, setData } = useFetchData<Board[] | null>(
    `members/me/boards?fields=name,id,closed`
  );
  const [dataUpdatingError, setDataUpdatingError] = useState<Error | null>(
    null
  );

  const [state, dispatch] = useReducer<Reducer<ButtonsState, ButtonsAction>>(
    disableButtonsReducer,
    initialButtonsState
  );
  const { showCreateButton, showAllButtons } = state;

  const setShowAllButtons = (disableButton: boolean) =>
    dispatch({ type: ActionTypes.SHOW_ALL_BUTTONS, payload: disableButton });
  
  const setshowCreateButton = (disableButton: boolean) =>
    dispatch({
      type: ActionTypes.SHOW_CREATE_BUTTON,
      payload: disableButton,
    });

  const navigate = useNavigate();
  const errorToastShown = error || dataUpdatingError;

  const openBoards = useMemo(
    () => (data ? data.filter((board) => !board.closed) : null),
    [data]
  );
  const closedBoards = useMemo(
    () => (data ? data.filter((board) => board.closed) : null),
    [data]
  );

  useEffect(() => {
    document.title = "Your Boards";
  }, []);

  return (
    <div className="mt-10 lg:max-w-4xl lg:w-screen">
      <div className="flex gap-2 items-center">
        <User />
        <h2 className="font-bold text-xl">Your Boards</h2>
      </div>

      {isLoading || openBoards?.length === 0 ? (
        <Loading />
      ) : (
        <div className="flex flex-wrap justify-between sm:justify-center md:justify-start  mx-auto gap-6 mt-5">
          {openBoards?.map((board) => {
            return (
              <Link
                to={`/Boards/${board.id}`}
                key={board.id}
                className="h-20 md:w-1/6 sm:w-1/4 w-[45%] bg-secondary text-secondary-foreground rounded-md px-3 py-3 overflow-y-hidden truncate"
              >
                {board.name}
              </Link>
            );
          })}

          <div className="py-3 h-fit flex md:justify-start items-start md:w-1/5 lg:w-1/6 w-1/4 bg-primary text-primary-foreground rounded-md overflow-y-hidden truncate">
            <CreatePopOver
              handleCreate={createBoard}
              createButton={showCreateButton}
              setCreateButton={setshowCreateButton}
              label="Board name"
              placeholder="Enter Board name"
              buttonText="Create new Board"
              children={
                <div className="flex gap-2 px-3 items-center justify-center focus:border-none">
                  <Plus /> Create board
                </div>
              }
            />
          </div>
          <ToastDestructive errorMessage={errorToastShown} />
        </div>
      )}

      <Separator className="mt-10" />

      {closedBoards?.length !== 0 && (
        <div className="mt-10">
          <ClosedElementsPopUp<Board>
            buttonsDisbaled={showAllButtons}
            handleReopen={handleReopenBoard}
            handleDelete={handleDeleteBoard}
            ElementArray={closedBoards}
            heading="Closed Boards"
          />
        </div>
      )}
    </div>
  );

  async function createBoard(boardName: string) {
    const params = {
      name: boardName,
      defaultLists: true,
    };

    try {
      setshowCreateButton(true);
      const response = await apiClient.post<Board>("/boards", null, { params });
      navigate(`/Boards/${response.data.id}`);
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setshowCreateButton(false);
    }
  }

  async function handleDeleteBoard(boardId: string) {
    try {
      setShowAllButtons(true);
      const url = `boards/${boardId}`;
      const response = await deleteElement(url);
      if (response === 200) {
        setData(data ? data.filter((board) => boardId !== board.id) : null);
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setShowAllButtons(false);
    }
  }

  async function handleReopenBoard(boardId: string) {
    try {
      setShowAllButtons(true);
      const response: Board = await updateData(`boards/${boardId}`, {
        closed: false,
      });
      if (response) {
        const newData = data
          ? [...data.map((board) => (boardId === board.id ? response : board))]
          : null;
        setData(newData);
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setShowAllButtons(false);
    }
  }
};

export default Boards;
