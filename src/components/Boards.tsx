import { useEffect, useMemo, useReducer, useState } from "react";
import { disableButtonsReducer, Board, customDispatch } from "../Interfaces";
import { Link, useNavigate } from "react-router-dom";
import { Plus, User } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { ToastDestructive } from "./Toast";
import {
  useCreateBoardMutation,
  useDeleteBoardMutation,
  useGetAllBoardsQuery,
  useToggleCloseBoardMutation,
} from "./features/BoardsApiSlice";
import Loading from "@/components/Loading";
import CreatePopOver from "./CreatePopOver";
import ClosedElementsPopUp from "./ClosedElementsPopUp";
import handleApiError from "@/HandleApiError";

const Boards = () => {
  const { data, error, isLoading } = useGetAllBoardsQuery({ type: "Boards" });

  const [createBoard] = useCreateBoardMutation();
  const [deleteBoard] = useDeleteBoardMutation();
  const [reOpenBoard] = useToggleCloseBoardMutation();
  const [dataUpdatingError, setDataUpdatingError] = useState<Error | null>(
    null
  );
  const navigate = useNavigate();
  const errorToastShown = error || dataUpdatingError;

  const [showCreateButton, dispatchCreateButton] = useReducer(
    disableButtonsReducer,
    true
  );
  const setshowCreateButton = (disableButton: boolean) =>
    customDispatch(disableButton, dispatchCreateButton);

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
              handleCreate={handleCreateBoard}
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
            handleReopen={handleReopenBoard}
            handleDelete={handleDeleteBoard}
            ElementArray={closedBoards}
            heading="Closed Boards"
          />
        </div>
      )}
    </div>
  );

  async function handleCreateBoard(boardName: string) {
    try {
      setshowCreateButton(true);
      const createdBoard = await createBoard({
        url: `boards`,
        boardName: boardName,
        type: "Boards",
      }).unwrap();
      navigate(`/Boards/${createdBoard.id}`);
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setshowCreateButton(false);
    }
  }
  
  async function handleDeleteBoard(boardId: string) {
    try {
      setshowCreateButton(true);
      await deleteBoard(boardId).unwrap();
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setshowCreateButton(false);
    }
  }

  async function handleReopenBoard(boardId: string) {
    try {
      await reOpenBoard({ boardId: boardId, isClosed: false });
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }
};

export default Boards;
