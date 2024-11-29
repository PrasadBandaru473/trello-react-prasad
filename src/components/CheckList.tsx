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
}

const API_KEY = "YOUR_TRELLO_API_KEY";
const TOKEN =
  "YOUR_TRELLO_TOKEN";

const CheckList: FC<ChecklistProps> = ({
  checkLists,
  setCheckLists,
  checkListPopUpCardId,
}) => {
  const [createListButton, setCreateChecklistButton] = useState(false);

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
                    <h2 className="text-xl">{checkList.name}</h2>
                  </div>
                  <Button
                    variant={"secondary"}
                    className="px-3"
                    onClick={() => handleDeleteChecklist(checkList.id)}
                  >
                    Delete
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-sm">{progress}%</p>
                  <Progress value={progress} className="my-2 h-1" />
                </div>

                {checkLists[checkListIndex].checkItems?.map(
                  (item, checkItemIndex) => {
                    return (
                      <div
                        key={item.id}
                        className="flex justify-between items-center"
                      >
                        <div className="flex items-center space-x-3 my-3">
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
                            className={`text-sm font-medium leading-none ${
                              item.state === "complete" && "line-through"
                            } peer-disabled:cursor-not-allowed peer-disabled:opacity-70 data-[state=checked]:line-through`}
                          >
                            {item.name}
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
    </>
  );

  function getCheckedItemsCount(checklistIndex: number): number {
    const checklist = checkLists[checklistIndex];
    const checkedItems = checklist.checkItems.filter(
      (item) => item.state === "complete"
    );
    return (
      (checkedItems.length / checkLists[checklistIndex].checkItems.length) * 100
    );
  }

  async function createChecklist(url: string) {
    try {
      setCreateChecklistButton(true);
      const response = await axios.post<Checklist>(url);
      return response.data;
    } catch (error) {
      console.error(
        "Error creating List:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
    } finally {
      setCreateChecklistButton(false);
    }
  }

  async function createCheckItem(url: string) {
    try {
      setCreateChecklistButton(true);
      const response = await axios.post<ChecklistItem>(url);
      return response.data;
    } catch (error) {
      console.error(
        "Error creating List:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
    } finally {
      setCreateChecklistButton(false);
    }
  }

  async function handleCreateCheckList(checklistName: string) {
    const url = `https://api.trello.com/1/cards/${checkListPopUpCardId}/checklists?name=${checklistName}&pos=bottom&key=${API_KEY}&token=${TOKEN}`;
    const createdCheckList = await createChecklist(url);
    if (createdCheckList) {
      const newCheckList = checkLists;
      setCheckLists([...newCheckList, createdCheckList]);
    }
  }

  async function handleCreateCheckItem(
    checkItemName: string,
    checklistId: string,
    checkListIndex: number
  ) {
    const url = `https://api.trello.com/1/checklists/${checklistId}/checkItems?name=${checkItemName}&pos=bottom&key=${API_KEY}&token=${TOKEN}`;
    try {
      const createdCheckItem = await createCheckItem(url);
      if (createdCheckItem) {
        const newChecklist = [...checkLists];
        let newCheckListItems = [...newChecklist[checkListIndex].checkItems];
        newCheckListItems = newCheckListItems ?? [];
        newCheckListItems.push(createdCheckItem);
        newChecklist[checkListIndex].checkItems = newCheckListItems;
        setCheckLists([...newChecklist]);
      }
    } catch (error) {
      console.log(error);
    }
  }

  async function handleCheckBoxChange(
    itemId: string,
    checklistId: string,
    cardId: string | undefined,
    checklistIndex: number,
    checkItemIndex: number
  ) {
    try {
      const newCheckList = checkLists;
      const updatingState =
        newCheckList[checklistIndex].checkItems[checkItemIndex].state ===
        "complete"
          ? "incomplete"
          : "complete";

      const url = `https://api.trello.com/1/cards/${cardId}/checklist/${checklistId}/checkItem/${itemId}?key=${API_KEY}&token=${TOKEN}`;
      await updateData(url, { state: updatingState });
      newCheckList[checklistIndex].checkItems[checkItemIndex].state =
        updatingState;
      setCheckLists([...newCheckList]);
    } catch (error) {
      console.log(error);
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
      }
    } catch (error) {
      console.error(
        "Error creating List:",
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
      console.error(
        "Error creating List:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
    }
  }
};
export default CheckList;
