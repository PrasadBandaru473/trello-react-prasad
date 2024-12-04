import { useNavigate, useParams } from "react-router-dom";
import { Skeleton } from "./ui/skeleton";
import { Separator } from "./ui/separator";
import { Button } from "./ui/button";
import { useState, useEffect } from "react";
import { OpenCheckListPopUpProvider } from "./CheckListPopProvider";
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
import CheckListPopUp from "./CheckListPopUp";
import handleApiError from "@/HandleApiError";
import { Board, List } from "./Boards";



const API_KEY = "YOUR_TRELLO_API_KEY";
const TOKEN =
  "YOUR_TRELLO_TOKEN";

const SingleBoard = () => {
  const boardId = useParams().boardId;
  const ListURL = `https://api.trello.com/1/boards/${boardId}/lists?filter=all&key=${API_KEY}&token=${TOKEN}`;
  const boardURL = `https://api.trello.com/1/boards/${boardId}?fields=name&key=${API_KEY}&token=${TOKEN}`;
  const {
    data: boardData,
    error: boardError,
    isLoading: boardLoading,
  } = useFetchData<Board>(boardURL);
  const { data, error, isLoading } = useFetchData<List[]>(ListURL);
  const [openLists, setOpenLists] = useState<List[]>([]);
  const [closedLists, setClosedLists] = useState<List[]>([]);
  const [createListButton, setCreateListButton] = useState(true);
  const [dataUpdatingError, setDataUpdatingError] = useState<Error | null>(
    null
  );
  const [buttonsDisbaled, setButtonsDisabled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = boardData ? boardData.name : "Unknown board";
  }, [boardData]);

  useEffect(() => {
    if (!data) {
      return;
    }
    setOpenLists([...data.filter((board) => !board.closed)]);
    setClosedLists([...data.filter((board) => board.closed)]);
  }, [data]);

  if (error) {
    return <div>Error occured: {error.message}</div>;
  }

  if (boardError) {
    return <div>Error occured: {boardError.message}</div>;
  }

  if (dataUpdatingError) {
    return <div>Error occured: {dataUpdatingError.message}</div>;
  }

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
          <div className="">
            <div className="flex items-start gap-2 mt-5 overflow-x-scroll scrollbar-hide ">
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
                handleCreate={handleCreateList}
                createButton={createListButton}
                setCreateButton={setCreateListButton}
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
              disabled={buttonsDisbaled}
            >
              Close Board
            </Button>
          </div>
        )}
      </div>
      <CheckListPopUp />
    </OpenCheckListPopUpProvider>
  );

  async function handleCreateList(listName: string) {
    const url = `https://api.trello.com/1/boards/${boardId}/lists?name=${listName}&pos=bottom&key=${API_KEY}&token=${TOKEN}`;
    try {
      setCreateListButton(true);
      const response = await axios.post<List>(url);
      setOpenLists((prevLists) => [...prevLists, response.data]);
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setCreateListButton(false);
    }
  }

  async function handleCloseList(listId: string) {
    try {
      setButtonsDisabled(true);
      const data = await updateData(
        `https://api.trello.com/1/lists/${listId}?key=${API_KEY}&token=${TOKEN}`,
        {
          closed: true,
        }
      );
      if (data) {
        const closedList = openLists.find((list) => list.id === listId);
        if (closedList) {
          setOpenLists((prevOpenLists) => {
            const newOpenLists = prevOpenLists.filter(
              (list) => list.id !== listId
            );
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
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setButtonsDisabled(false);
    }
  }

  async function handleDeleteList(listId: string) {
    try {
      setButtonsDisabled(true);
      const url = `https://api.trello.com/1/Lists/${listId}?key=${API_KEY}&token=${TOKEN}`;
      const response = await deleteElement(url);
      if (response === 200) {
        setClosedLists((prevClosedLists) =>
          prevClosedLists.filter((list) => list.id !== listId)
        );
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setButtonsDisabled(false);
    }
  }

  async function handleReopenList(listId: string) {
    try {
      setButtonsDisabled(true);
      const data = await updateData(
        `https://api.trello.com/1/Lists/${listId}?key=${API_KEY}&token=${TOKEN}`,
        {
          closed: false,
        }
      );
      if (data) {
        const reOpenedList = closedLists.find((list) => list.id === listId);
        if (reOpenedList) {
          setOpenLists((prevOpenLists) => [...prevOpenLists, reOpenedList]);
          setClosedLists((prevClosedLists) =>
            prevClosedLists.filter((list) => list.id !== listId)
          );
        }
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setButtonsDisabled(false);
    }
  }

  async function handleCloseBoard(boardId: string) {
    try {
      setButtonsDisabled(true);
      const data = await updateData(
        `https://api.trello.com/1/boards/${boardId}?key=${API_KEY}&token=${TOKEN}`,
        {
          closed: true,
        }
      );
      if (data) {
        navigate("/");
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setButtonsDisabled(false);
    }
  }

  async function handleBoardNameChange(inputValue: string) {
    try {
      await updateData(
        `https://api.trello.com/1/boards/${boardId}?key=${API_KEY}&token=${TOKEN}`,
        {
          name: inputValue,
        }
      );
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }
};

export default SingleBoard;
