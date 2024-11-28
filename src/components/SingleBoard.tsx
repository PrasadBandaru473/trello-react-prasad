import { useNavigate, useParams } from "react-router-dom";
import { Skeleton } from "./ui/skeleton";
import { Separator } from "./ui/separator";
import { Button } from "./ui/button";
import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import updateData from "../updateData";
import SingleList from "@/components/SingleList";
import useFetchData from "@/useFetchData";
import axios from "axios";
import Loading from "./Loading";
import CreatePopOver from "./CreatePopOver";
import ModifyName from "./ModifyName";
import ClosedElementsPopUp from "./ClosedElementsPopUp";
import deleteElement from "../deleteElement";

interface List {
  id: string;
  name: string;
  closed: boolean;
  pos: number;
  idBoard: string;
}

interface Board {
  id: string;
  name: string;
  closed: boolean;
}

const API_KEY = "YOUR_TRELLO_API_KEY";
const TOKEN =
  "YOUR_TRELLO_TOKEN";
const SingleBoard = () => {
  const boardId = useParams().boardId;
  const boardURL = `https://api.trello.com/1/boards/${boardId}?key=${API_KEY}&token=${TOKEN}`;
  const {
    data: boardData,
    error: boardError,
    isLoading: boardLoading,
  } = useFetchData<Board>(boardURL);
  const URL = `https://api.trello.com/1/boards/${boardId}/lists?filter=all&key=${API_KEY}&token=${TOKEN}`;
  const { data, error, isLoading } = useFetchData<List[]>(URL);
  const [openLists, setOpenLists] = useState<List[]>([]);
  const [closedLists, setClosedLists] = useState<List[]>([]);
  const [dataChangingError, setDataChangingError] = useState<Error | null>();
  const [buttonsDisbaled, setButtonsDisabled] = useState(false);
  const [isOpen, setIsOpen] = useState(false); // State to control Popover visibility
  const navigate = useNavigate();
  useEffect(() => {
    if (!data) {
      return;
    }
    setClosedLists([...data.filter((board) => board.closed)]);
  }, [data]);

  useEffect(() => {
    if (!data) {
      return;
    }
    setOpenLists([...data.filter((board) => !board.closed)]);
  }, [data]);

  const [createListButton, setCreateListButton] = useState(true);

  async function createList(listName: string) {
    const url = `https://api.trello.com/1/boards/${boardId}/lists?name=${listName}&pos=bottom&key=${API_KEY}&token=${TOKEN}`;
    try {
      setCreateListButton(true);
      const response = await axios.post<List>(url);
      return response.data;
    } catch (error) {
      console.error(
        "Error creating List:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
    } finally {
      setCreateListButton(false);
    }
  }

  async function handleCreateList(listName: string) {
    setIsOpen(false);
    const createdList = await createList(listName);
    if (createdList) {
      setOpenLists((prevLists) => [...prevLists, createdList]);
    }
  }

  async function handleCloseList(listId: string) {
    setButtonsDisabled(true);
    const data = await updateData(
      `https://api.trello.com/1/lists/${listId}?key=${API_KEY}&token=${TOKEN}`,
      {
        closed: true,
      }
    );

    const closedList = openLists.find((list) => list.id === listId);
    if (closedList) {
      setOpenLists((prevOpenLists) => {
        const newOpenLists = prevOpenLists.filter((list) => list.id !== listId);
        return newOpenLists;
      });

      setClosedLists((prevClosedLists) => {
        const newClosedLists = [
          ...prevClosedLists,
          { ...closedList, closed: true },
        ];
        return newClosedLists;
      });
    }
    setButtonsDisabled(false);
    if (data && data instanceof Error) {
      setDataChangingError(data);
      return;
    }
  }

  async function handleCloseBoard(boardId: string) {
    setButtonsDisabled(true);
    const data = await updateData(
      `https://api.trello.com/1/boards/${boardId}?key=${API_KEY}&token=${TOKEN}`,
      {
        closed: true,
      }
    );
    setButtonsDisabled(false);
    if (data instanceof Error) {
      setDataChangingError(data);
    }
    navigate("/");
  }

  async function handleDeleteList(listId: string) {
    setButtonsDisabled(true);
    const url = `https://api.trello.com/1/Lists/${listId}?key=${API_KEY}&token=${TOKEN}`;
    const response = await deleteElement(url);
    setButtonsDisabled(false);
    if (response instanceof Error) {
      setDataChangingError(response);
    }
    setClosedLists((prevClosedLists) =>
      prevClosedLists.filter((list) => list.id !== listId)
    );
    console.log(response);
  }

  async function handleReopenList(listId: string) {
    setButtonsDisabled(true);
    const data = await updateData(
      `https://api.trello.com/1/Lists/${listId}?key=${API_KEY}&token=${TOKEN}`,
      {
        closed: false,
      }
    );
    if (data instanceof Error) {
      setDataChangingError(data);
    }
    setButtonsDisabled(false);
    const reOpenedList = closedLists.find((list) => list.id === listId);
    if (reOpenedList) {
      setOpenLists((prevOpenLists) => [...prevOpenLists, reOpenedList]);
      setClosedLists((prevClosedLists) =>
        prevClosedLists.filter((list) => list.id !== listId)
      );
    }
  }

  async function handleBoardNameChange(inputValue: string) {
    const data = await updateData(
      `https://api.trello.com/1/boards/${boardId}?key=${API_KEY}&token=${TOKEN}`,
      {
        name: inputValue,
      }
    );
    if (data instanceof Error) {
      setDataChangingError(data);
    }
  }

  if (error) {
    return <div>Error occured: {error.message}</div>;
  }

  if (boardError) {
    return <div>Error occured: {boardError.message}</div>;
  }

  if (dataChangingError) {
    return <div>Error occured: {dataChangingError.message}</div>;
  }

  return (
    <>
      <div className="mt-10">
        <div className="flex justify-between">
          <h1 className="font-bold text-xl">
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
          {closedLists.length !== 0 && (
            <div>
              <ClosedElementsPopUp<List>
                buttonsDisbaled={buttonsDisbaled}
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
          <div>
            <div className="flex items-start gap-2 mt-5 overflow-x-scroll scrollbar-hide">
              {openLists?.map((list) => {
                return (
                  <SingleList
                    key={list.id}
                    list={list}
                    handleCloseList={handleCloseList}
                    buttonsDisbaled={buttonsDisbaled}
                  />
                );
              })}

              <CreatePopOver
                isOpen={isOpen}
                setIsOpen={setIsOpen}
                handleCreate={handleCreateList}
                createButton={createListButton}
                setCreateButton={setCreateListButton}
                children={
                  <div className="my-1 mx-3 bg-primary text-secondary mt-5 rounded-md p-2 min-w-56 h-fit flex gap-2 items-center">
                    <Plus />
                    <p className="font-bold">Add another List</p>
                  </div>
                }
              />
            </div>
            <Separator className="my-5" />
            <Button
              onClick={() => boardId && handleCloseBoard(boardId)}
              disabled={buttonsDisbaled}
            >
              Close Board
            </Button>
          </div>
        )}
      </div>
    </>
  );
};

export default SingleBoard;
