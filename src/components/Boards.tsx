import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, User } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import Loading from "@/components/Loading";
import useFetchData from "@/useFetchData";
import axios from "axios";
import CreatePopOver from "./CreatePopOver";
import ClosedElementsPopUp from "./ClosedElementsPopUp";
import updateData from "../updateData";
import deleteElement from "../deleteElement";
import handleApiError from "@/HandleApiError";

export interface Board {
  id: string;
  name: string;
  closed: boolean;
}

export interface List {
  id: string;
  name: string;
  closed: boolean;
  pos: number;
  idBoard: string;
}

export interface Card {
  id: string;
  name: string;
  closed: boolean;
  idList: string;
}

export interface ChecklistItem {
  id: string;
  name: string;
  nameData: {
    emoji: Record<string, unknown>;
  };
  pos: number;
  state: "incomplete" | "complete";
  due: string | null;
  dueReminder: number;
  idMember: string | null;
  idChecklist: string;
}

export interface Checklist {
  id: string;
  name: string;
  idBoard: string;
  idCard: string;
  pos: number;
  checkItems: ChecklistItem[];
}

const API_KEY = "YOUR_TRELLO_API_KEY";
const TOKEN =
  "YOUR_TRELLO_TOKEN";

const Boards = () => {
  const { data, error, isLoading, setData } = useFetchData<Board[] | null>(
    `https://api.trello.com/1/members/me/boards?fields=name,id,closed&key=${API_KEY}&token=${TOKEN}`
  );
  const openBoards = useMemo(
    () => (data ? data.filter((board) => !board.closed) : null),
    [data]
  );
  const closedBoards = useMemo(
    () => (data ? data.filter((board) => board.closed) : null),
    [data]
  );
  // const [openBoards, setOpenBoards] = useState<Board[]>([]);
  // const [closedBoards, setClosedBoards] = useState<Board[]>([]);
  const [dataUpdatingError, setDataUpdatingError] = useState<Error | null>(
    null
  );
  const [createBoardButton, setCreateBoardButton] = useState(true);
  const [buttonsDisbaled, setButtonsDisabled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Your Boards";
  }, []);

  // useEffect(() => {
  //   if (!data) {
  //     return;
  //   }
  //   setOpenBoards([...data.filter((board) => !board.closed)]);
  //   setClosedBoards([...data.filter((board) => board.closed)]);
  // }, [data]);

  if (error) {
    return <div>Error occured: {error.message}</div>;
  }

  if (dataUpdatingError) {
    return <div>Error occured: {dataUpdatingError.message}</div>;
  }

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
              createButton={createBoardButton}
              setCreateButton={setCreateBoardButton}
              label="Board name"
              placeholder="Enter Board name"
              buttonText="Create new Board"
              children={
                <div className="flex gap-2 px-3 items-center justify-center">
                  <Plus /> Create board
                </div>
              }
            />
          </div>
        </div>
      )}

      <Separator className="mt-10" />

      {closedBoards?.length !== 0 && (
        <div className="mt-10">
          <ClosedElementsPopUp<Board>
            buttonsDisbaled={buttonsDisbaled}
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
    const url = `https://api.trello.com/1/boards/`;
    const params = {
      name: boardName,
      defaultLists: true,
      key: API_KEY,
      token: TOKEN,
    };

    try {
      setCreateBoardButton(true);
      const response = await axios.post<Board>(url, null, { params });
      navigate(`/Boards/${response.data.id}`);
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setCreateBoardButton(false);
    }
  }

  async function handleDeleteBoard(boardId: string) {
    try {
      setButtonsDisabled(true);
      const url = `https://api.trello.com/1/boards/${boardId}?key=${API_KEY}&token=${TOKEN}`;
      const response = await deleteElement(url);
      if (response === 200) {
        setData(data ? data.filter((board) => boardId !== board.id) : null);
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setButtonsDisabled(false);
    }
  }

  async function handleReopenBoard(boardId: string) {
    try {
      setButtonsDisabled(true);
      const response: Board = await updateData(
        `https://api.trello.com/1/boards/${boardId}?key=${API_KEY}&token=${TOKEN}`,
        {
          closed: false,
        }
      );
      if (response) {
        const newData = data
          ? [...data.map((board) => (boardId === board.id ? response : board))]
          : null;
        setData(newData);
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setButtonsDisabled(false);
    }
  }
};

export default Boards;
