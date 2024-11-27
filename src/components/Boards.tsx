import { Clipboard, User, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Button } from "./ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import useFetchData from "@/useFetchData";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
interface Board {
  id: string;
  name: string;
  closed: boolean;
}
const API_KEY = "YOUR_TRELLO_API_KEY";
const TOKEN =
  "YOUR_TRELLO_TOKEN";

const Boards = () => {
  const { data, error, isLoading } = useFetchData<Board[] | null>(
    `https://api.trello.com/1/members/me/boards?fields=name,id,closed&key=${API_KEY}&token=${TOKEN}`
  );
  const [buttonsDisbaled, setButtonsDisabled] = useState(false);
  const [openBoards, setOpenBoards] = useState<Board[]>([]);
  const [closedBoards, setClosedBoards] = useState<Board[]>([]);
  const [createBoardButton, setCreateBoardButton] = useState(true);
  const [dataChangingError, setDataChangingError] = useState<Error | null>(
    null
  );
  const navigate = useNavigate();
  const createBoardRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (!data) {
      return;
    }
    setClosedBoards([...data.filter((board) => board.closed)]);
  }, [data]);
  useEffect(() => {
    if (!data) {
      return;
    }
    setOpenBoards([...data.filter((board) => !board.closed)]);
  }, [data]);

  async function deleteBoard(boardId: string) {
    try {
      setButtonsDisabled(true);
      await axios.delete<Board[]>(
        `https://api.trello.com/1/boards/${boardId}?key=${API_KEY}&token=${TOKEN}`
      );
    } catch (err) {
      setDataChangingError(
        err instanceof Error ? err : new Error("Unknown Error")
      );
    } finally {
      setButtonsDisabled(false);
    }
  }

  async function createBoard(boardName: string) {
    const url = `https://api.trello.com/1/boards/`;

    const params = {
      name: boardName,
      defaultLists: true,
      key: API_KEY,
      token: TOKEN,
    };

    try {
      const response = await axios.post<Board>(url, null, { params });
      navigate(`/${response.data.id}`);
      return response.data;
    } catch (error) {
      console.error(
        "Error creating board:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
    }
  }

  async function reOpenBoard(boardId: string) {
    try {
      setButtonsDisabled(true);
      await axios.put<Board[]>(
        `https://api.trello.com/1/boards/${boardId}?key=${API_KEY}&token=${TOKEN}`,
        {
          closed: false,
        }
      );
    } catch (err) {
      setDataChangingError(
        err instanceof Error ? err : new Error("Unknown Error")
      );
    } finally {
      setButtonsDisabled(false);
    }
  }

  async function handleDeleteBoard(boardId: string) {
    await deleteBoard(boardId);
    setClosedBoards((prevClosedBoards) =>
      prevClosedBoards.filter((board) => board.id !== boardId)
    );
  }

  async function handleReopenBoard(boardId: string) {
    await reOpenBoard(boardId);
    const reOpenedBoard = closedBoards.find((board) => board.id === boardId);
    if (reOpenedBoard) {
      setOpenBoards((prevOpenBoards) => [...prevOpenBoards, reOpenedBoard]);
      setClosedBoards((prevClosedBoards) =>
        prevClosedBoards.filter((board) => board.id !== boardId)
      );
    }
  }

  function handleInputChange() {
    if (createBoardRef.current && createBoardRef.current.value.length > 3) {
      setCreateBoardButton(false);
    } else {
      setCreateBoardButton(true);
    }
  }

  if (error) {
    return <div>Error occured: {error.message}</div>;
  }

  if (dataChangingError) {
    return <div>Error occured: {dataChangingError.message}</div>;
  }

  return (
    <div className="mt-10">
      <div className="flex gap-2 items-center">
        <User />
        <h2 className="font-bold text-xl">Your Boards</h2>
      </div>
      {isLoading || openBoards.length === 0 ? (
        <div className="mt-5">
          <div className="flex flex-col space-y-3">
            <Skeleton className="h-[125px] w-[250px] rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-[250px]" />
              <Skeleton className="h-4 w-[200px]" />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-6 mt-5">
          {openBoards.map((board) => {
            return (
              <Link
                to={`/${board.id}`}
                key={board.id}
                className="max-h-20 w-1/6 bg-secondary text-secondary-foreground rounded-md px-3 py-3 overflow-y-hidden truncate"
              >
                {board.name}
              </Link>
            );
          })}
          <Popover>
            <PopoverTrigger className="max-h-20 w-1/6 bg-secondary text-secondary-foreground rounded-md px-3 py-3 overflow-y-hidden break-words">
              Create Board
            </PopoverTrigger>
            <PopoverContent>
              <Label htmlFor="cardTitle">Board name</Label>
              <Input
                id="cardTitle"
                type="text"
                placeholder="Enter board name"
                className="mt-1"
                ref={createBoardRef}
                onChange={handleInputChange}
              />
              <Button
                className="mt-5 w-full"
                disabled={createBoardButton}
                onClick={() =>
                  createBoardRef.current &&
                  createBoard(createBoardRef.current.value)
                }
              >
                Create new board
              </Button>
            </PopoverContent>
          </Popover>
        </div>
      )}
      <Separator className="mt-5" />
      {closedBoards.length !== 0 && (
        <div className="mt-10">
          <AlertDialog>
            <AlertDialogTrigger className="bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 rounded-md">
              Closed Boards
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  <div className="flex justify-between items-center">
                    <div className="flex gap-2 items-center">
                      <Clipboard />
                      <h2>Closed Cards</h2>
                    </div>
                    <AlertDialogCancel disabled={buttonsDisbaled}>
                      <X />
                    </AlertDialogCancel>
                  </div>
                </AlertDialogTitle>
              </AlertDialogHeader>
              <AlertDialogDescription />
              {closedBoards.map((board) => {
                return (
                  <div
                    key={board.id}
                    className="flex justify-between max-w-full"
                  >
                    <div className="bg-secondary w-1/2 text-secondary-foreground rounded-md px-3 py-3 overflow-y-hidden truncate">
                      {board.name}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant={"outline"}
                        disabled={buttonsDisbaled}
                        onClick={() => handleReopenBoard(board.id)}
                      >
                        Reopen
                      </Button>
                      <Button
                        variant={"destructive"}
                        onClick={() => handleDeleteBoard(board.id)}
                        disabled={buttonsDisbaled}
                      >
                        {buttonsDisbaled ? "Deleting..." : "Delete"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </div>
  );
};

export default Boards;
