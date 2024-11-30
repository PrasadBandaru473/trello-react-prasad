import { useNavigate, useParams } from "react-router-dom";
import { Skeleton } from "./ui/skeleton";
import { Separator } from "./ui/separator";
import { Button } from "./ui/button";
import { useState, useEffect } from "react";
import { Plus, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import updateData from "../updateData";
import SingleList from "@/components/SingleList";
import useFetchData from "@/useFetchData";
import axios from "axios";
import Loading from "./Loading";
import CreatePopOver from "./CreatePopOver";
import ModifyName from "./ModifyName";
import ClosedElementsPopUp from "./ClosedElementsPopUp";
import deleteElement from "../deleteElement";
import CheckList from "./CheckList";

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

interface Card {
  id: string;
  name: string;
  closed: boolean;
  idList: string;
}

interface ChecklistItem {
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

interface Checklist {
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
  const [dataChangingError, setDataChangingError] = useState<Error | null>();
  const [buttonsDisbaled, setButtonsDisabled] = useState(false);
  const [checkListPopUp, setCheckListPopUp] = useState(false);
  const [checkLists, setCheckLists] = useState<Checklist[]>([]);
  const [showCompletedItems, setShowCompletedItems] = useState(false);
  const [checkListPopUpList, setCheckListPopUpList] = useState<
    List | undefined
  >(undefined);
  const [checkListPopUpCard, setCheckListPopUpCard] = useState<
    Card | undefined
  >(undefined);
  const navigate = useNavigate();
  const checkListsURL = `https://api.trello.com/1/cards/${checkListPopUpCard?.id}/checklists?key=${API_KEY}&token=${TOKEN}`;
  const {
    data: checkListOnCard,
    isLoading: checkListLoading,
    error: checkListError,
  } = useFetchData<Checklist[] | null>(
    checkListPopUpCard?.id ? checkListsURL : null
  );

  useEffect(() => {
    document.title = boardData ? boardData.name : "Unknown board";
  }, [boardData]);

  useEffect(() => {
    if (checkListOnCard) {
      setCheckLists([...checkListOnCard]);
    }
  }, [checkListOnCard]);

  function openCheckListPopUp(
    e: React.MouseEvent<HTMLDivElement>,
    card: Card,
    list: List
  ) {
    if (e.target instanceof HTMLDivElement) {
      setCheckListPopUp(true);
      setCheckListPopUpList(list);
      setCheckListPopUpCard(card);
    }
  }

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

  if (dataChangingError) {
    return <div>Error occured: {dataChangingError.message}</div>;
  }

  return (
    <>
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
                textWidth={18}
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
                    openCheckListPopUp={(
                      e: React.MouseEvent<HTMLDivElement>,
                      card: Card
                    ) => openCheckListPopUp(e, card, list)}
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

      {checkListError ? (
        <div>Error loading checklist: {checkListError.message}</div>
      ) : (
        <AlertDialog open={checkListPopUp}>
          <AlertDialogContent className="select-none mt-40 !max-h-[80%] overflow-y-scroll scrollbar-hide">
            <AlertDialogHeader className="flex w-full flex-row justify-between items-center truncate">
              <div className="max-w-sm overflow-hidden">
                <AlertDialogTitle className="truncate">
                  {checkListPopUpCard?.name}
                </AlertDialogTitle>
                <AlertDialogDescription className="truncate">
                  in list <strong>{checkListPopUpList?.name}</strong>
                </AlertDialogDescription>
              </div>
              <AlertDialogCancel onClick={() => setCheckListPopUp(false)}>
                <X />
              </AlertDialogCancel>
            </AlertDialogHeader>
            {checkListLoading ? (
              <Loading />
            ) : (
              <div className="flex flex-col">
                <Button
                  variant={"outline"}
                  className="px-2 self-end"
                  onClick={() => setShowCompletedItems((prev) => !prev)}
                >
                  {showCompletedItems
                    ? "Hide completed items"
                    : "Show completed items"}
                </Button>

                <CheckList
                  checkLists={checkLists}
                  setCheckLists={setCheckLists}
                  checkListPopUpCardId={checkListPopUpCard?.id}
                  showCompletedItems={showCompletedItems}
                />
              </div>
            )}
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  );

  async function handleCreateList(listName: string) {
    const url = `https://api.trello.com/1/boards/${boardId}/lists?name=${listName}&pos=bottom&key=${API_KEY}&token=${TOKEN}`;
    try {
      setCreateListButton(true);
      const response = await axios.post<List>(url);
      setOpenLists((prevLists) => [...prevLists, response.data]);
    } catch (error) {
      setDataChangingError(
        error instanceof Error ? error : new Error("Unknown Error")
      );
      console.error(
        "Error creating List:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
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
      setDataChangingError(
        error instanceof Error ? error : new Error("Unknown Error")
      );
      console.error(
        "Error closing List:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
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
      setDataChangingError(
        error instanceof Error ? error : new Error("Unknown Error")
      );
      console.error(
        "Error deleting list:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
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
      setDataChangingError(
        error instanceof Error ? error : new Error("Unknown Error")
      );
      console.error(
        "Error reopening list:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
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
      setDataChangingError(
        error instanceof Error ? error : new Error("Unknown Error")
      );
      console.error(
        "Error closing Board:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
    } finally {
      setButtonsDisabled(false);
    }
  }

  async function handleBoardNameChange(inputValue: string) {
    try {
      const data = await updateData(
        `https://api.trello.com/1/boards/${boardId}?key=${API_KEY}&token=${TOKEN}`,
        {
          name: inputValue,
        }
      );
      if (data instanceof Error) {
        setDataChangingError(data);
      }
    } catch (error) {
      setDataChangingError(
        error instanceof Error ? error : new Error("Unknown Error")
      );
      console.error(
        "Error updating board name list:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
    }
  }
};

export default SingleBoard;
