import { FC, useState } from "react";
import { CircleCheckBig } from "lucide-react";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import Loading from "./Loading";
import CreatePopOver from "./CreatePopOver";
import axios from "axios";
import deleteElement from "../deleteElement";
import updateData from "../updateData";
import ModifyName from "./ModifyName";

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

interface ChecklistProps {
  checkLists: Checklist[];
  setCheckLists: (checkList: Checklist[]) => void;
  checkListPopUpCardId: string | undefined;
  showCompletedItems: boolean;
  setShowCompletedItems: (
    value: boolean | ((prevState: boolean) => boolean)
  ) => void;
}

const API_KEY = "YOUR_TRELLO_API_KEY";
const TOKEN =
  "YOUR_TRELLO_TOKEN";

const CheckList: FC<ChecklistProps> = ({
  checkLists,
  setCheckLists,
  checkListPopUpCardId,
  showCompletedItems,
  setShowCompletedItems,
}) => {
  const [createListButton, setCreateChecklistButton] = useState(false);
  const [dataUpdatingError, setDataUpdatingError] = useState<Error | null>(
    null
  );

  if (dataUpdatingError) {
    return <div>Error occured {dataUpdatingError.message}</div>;
  }

  return !checkLists ? (
    <Loading />
  ) : (
    <>
      <div>
        {checkLists.length === 0 ? (
          <div>No checklists</div>
        ) : (
          checkLists?.map((checkList, checkListIndex) => {
            const progress: number = getCheckedItemsCount(checkListIndex);
            return (
              <div key={checkList.id}>
                <div className="flex justify-between items-center my-2">
                  <div className="flex gap-2 items-center">
                    <CircleCheckBig size={18} />
                    <ModifyName
                      name={checkList.name || ""}
                      handleInputChange={(inputValue) =>
                        handleChecklistNameChange(
                          inputValue,
                          checkListIndex,
                          checkList.id
                        )
                      }
                      classes="!text-xl truncate w-1/2"
                      textWidth={0}
                      isFocus={false}
                      children={""}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant={"outline"}
                      className="px-2"
                      onClick={() => setShowCompletedItems((prev) => !prev)}
                    >
                      {showCompletedItems
                        ? "Hide completed items"
                        : "Show completed items"}
                    </Button>
                    <Button
                      variant={"secondary"}
                      className="px-3"
                      onClick={() => handleDeleteChecklist(checkList.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <p className="text-sm">{progress ? progress : 0}%</p>
                  <Progress value={progress} className="my-2 h-1" />
                </div>

                {checkLists[checkListIndex].checkItems?.map(
                  (item, checkItemIndex) => {
                    if (!showCompletedItems && item.state === "complete") {
                      return;
                    }
                    return (
                      <div
                        key={item.id}
                        className="flex justify-between items-center"
                      >
                        <div className="flex items-center space-x-3 my-3 max-w-sm overflow-hidden">
                          <Checkbox
                            id="terms2"
                            checked={item.state === "complete"}
                            onClick={() =>
                              handleCheckBoxChange(
                                item.id,
                                checkList.id,
                                checkListPopUpCardId,
                                checkListIndex,
                                checkItemIndex
                              )
                            }
                          />
                          <label
                            htmlFor="terms2"
                            className={` text-sm font-medium leading-none truncate ${
                              item.state === "complete" && "line-through"
                            } peer-disabled:cursor-not-allowed peer-disabled:opacity-70 p-1`}
                          >
                            <ModifyName
                              name={item.name || ""}
                              handleInputChange={(inputValue) =>
                                handleCheckItemNameChange(
                                  inputValue,
                                  item.id,
                                  checkList.id,
                                  checkListPopUpCardId,
                                  checkListIndex,
                                  checkItemIndex
                                )
                              }
                              classes="!text-xl truncate w-1/2"
                              textWidth={0}
                              isFocus={false}
                              children={""}
                            />
                          </label>
                        </div>
                        <Button
                          variant={"outline"}
                          className="px-2"
                          onClick={() =>
                            handleDeleteCheckItem(
                              checkList.id,
                              item.id,
                              checkListIndex
                            )
                          }
                        >
                          Delete item
                        </Button>
                      </div>
                    );
                  }
                )}
                <CreatePopOver
                  handleCreate={(checkItemName) =>
                    handleCreateCheckItem(
                      checkItemName,
                      checkList.id,
                      checkListIndex
                    )
                  }
                  createButton={createListButton}
                  setCreateButton={setCreateChecklistButton}
                  label="Item name"
                  placeholder="Enter Item name"
                  buttonText="Create new Item"
                  children={
                    <div className="my-1 bg-secondary text-primary text-sm rounded-md p-2 h-fit flex gap-2 items-center">
                      <p className="font-bold">Add item</p>
                    </div>
                  }
                />
              </div>
            );
          })
        )}
      </div>
      <div>
        <CreatePopOver
          handleCreate={handleCreateCheckList}
          createButton={createListButton}
          setCreateButton={setCreateChecklistButton}
          label="Checklist name"
          placeholder="Enter checklist name"
          buttonText="Create new checklist"
          children={
            <div className="my-1 bg-primary w-fit text-secondary mt-5 rounded-md p-2 h-fit flex gap-2 items-center">
              <p className="font-bold">Add Checklist</p>
            </div>
          }
        />
      </div>
    </>
  );

  async function handleChecklistNameChange(
    inputValue: string,
    checkListIndex: number,
    checklistId: string
  ) {
    const url = `https://api.trello.com/1/checklists/${checklistId}?name=${inputValue}&key=${API_KEY}&token=${TOKEN}`;
    try {
      const response = await axios.put<Checklist>(url);
      const updatedChecklist = response.data;
      if (updatedChecklist) {
        const newCheckList = checkLists;
        newCheckList[checkListIndex] = updatedChecklist;
        setCheckLists([...newCheckList]);
      }
    } catch (error) {
      setDataUpdatingError(
        error instanceof Error ? error : new Error("Unknown Error")
      );
      console.error(
        "Error updating checklist:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
    }
  }

  async function handleCreateCheckList(checklistName: string) {
    const url = `https://api.trello.com/1/cards/${checkListPopUpCardId}/checklists?name=${checklistName}&pos=bottom&key=${API_KEY}&token=${TOKEN}`;
    try {
      setCreateChecklistButton(true);
      const response = await axios.post<Checklist>(url);
      const createdCheckList = response.data;
      if (createdCheckList) {
        const newCheckList = checkLists;
        setCheckLists([...newCheckList, createdCheckList]);
      }
    } catch (error) {
      setDataUpdatingError(
        error instanceof Error ? error : new Error("Unknown Error")
      );
      console.error(
        "Error creating checklist:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
    } finally {
      setCreateChecklistButton(false);
    }
  }

  async function handleCreateCheckItem(
    checkItemName: string,
    checklistId: string,
    checkListIndex: number
  ) {
    const url = `https://api.trello.com/1/checklists/${checklistId}/checkItems?name=${checkItemName}&pos=bottom&key=${API_KEY}&token=${TOKEN}`;
    try {
      setCreateChecklistButton(true);
      const response = await axios.post<ChecklistItem>(url);
      const createdCheckItem = response.data;
      if (createdCheckItem) {
        const newChecklist = [...checkLists];
        let newCheckListItems = [...newChecklist[checkListIndex].checkItems];
        newCheckListItems = newCheckListItems ?? [];
        newCheckListItems.push(createdCheckItem);
        newChecklist[checkListIndex].checkItems = newCheckListItems;
        setCheckLists([...newChecklist]);
      }
    } catch (error) {
      setDataUpdatingError(
        error instanceof Error ? error : new Error("Unknown Error")
      );
      console.error(
        "Error creating checkitem:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
    } finally {
      setCreateChecklistButton(false);
    }
  }

  async function handleCheckItemNameChange(
    inputValue: string,
    itemId: string,
    checklistId: string,
    cardId: string | undefined,
    checklistIndex: number,
    checkItemIndex: number
  ) {
    const url = `https://api.trello.com/1/cards/${cardId}/checklist/${checklistId}/checkItem/${itemId}?key=${API_KEY}&token=${TOKEN}`;
    try {
      const newCheckList = checkLists;
      const reponse = await updateData(url, { name: inputValue });
      console.log(reponse);
      if (reponse) {
        newCheckList[checklistIndex].checkItems[checkItemIndex] = reponse;
        setCheckLists([...newCheckList]);
      }
    } catch (error) {
      setDataUpdatingError(
        error instanceof Error ? error : new Error("Unknown Error")
      );
      console.error(
        "Error checking checkitem:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
    }
  }

  async function handleCheckBoxChange(
    itemId: string,
    checklistId: string,
    cardId: string | undefined,
    checklistIndex: number,
    checkItemIndex: number
  ) {
    const url = `https://api.trello.com/1/cards/${cardId}/checklist/${checklistId}/checkItem/${itemId}?key=${API_KEY}&token=${TOKEN}`;
    try {
      const newCheckList = checkLists;
      const updatingState =
        newCheckList[checklistIndex].checkItems[checkItemIndex].state ===
        "complete"
          ? "incomplete"
          : "complete";

      await updateData(url, { state: updatingState });
      newCheckList[checklistIndex].checkItems[checkItemIndex].state =
        updatingState;
      setCheckLists([...newCheckList]);
    } catch (error) {
      setDataUpdatingError(
        error instanceof Error ? error : new Error("Unknown Error")
      );
      console.error(
        "Error checking checkitem:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
    }
  }

  async function handleDeleteChecklist(checklistId: string) {
    const url = `https://api.trello.com/1/cards/${checkListPopUpCardId}/checklists/${checklistId}?key=${API_KEY}&token=${TOKEN}`;
    try {
      const reponse = await deleteElement(url);
      if (reponse === 200) {
        const newCheckLists = checkLists.filter(
          (checklist) => checklist.id !== checklistId
        );
        setCheckLists([...newCheckLists]);
        if (dataUpdatingError) {
          return <div>Error occured {dataUpdatingError.message}</div>;
        }
      }
    } catch (error) {
      setDataUpdatingError(
        error instanceof Error ? error : new Error("Unknown Error")
      );
      console.error(
        "Error deleting checklist:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
    }
  }

  async function handleDeleteCheckItem(
    checklistId: string,
    checkItemId: string,
    checkListIndex: number
  ) {
    const url = `https://api.trello.com/1/checklists/${checklistId}/checkItems/${checkItemId}?key=${API_KEY}&token=${TOKEN}`;
    try {
      const response = await deleteElement(url);
      if (response === 200) {
        const newChecklist = [...checkLists];
        const newCheckListItems = [...newChecklist[checkListIndex].checkItems];
        newChecklist[checkListIndex].checkItems = newCheckListItems.filter(
          (item) => item.id !== checkItemId
        );
        setCheckLists([...newChecklist]);
      }
    } catch (error) {
      setDataUpdatingError(
        error instanceof Error ? error : new Error("Unknown Error")
      );
      console.error(
        "Error deleting checkitem:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
    }
  }

  function getCheckedItemsCount(checklistIndex: number): number {
    const checklist = checkLists[checklistIndex];
    const checkedItems = checklist.checkItems.filter(
      (item) => item.state === "complete"
    );
    return Math.round(
      (checkedItems.length / checkLists[checklistIndex].checkItems.length) * 100
    );
  }
};
export default CheckList;
