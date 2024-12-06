import {
  ActionTypes,
  ButtonsAction,
  ButtonsState,
  Checklist,
  ChecklistItem,
  disableButtonsReducer,
  initialButtonsState,
} from "../Interfaces";
import { FC, Reducer, useReducer, useState } from "react";
import { CircleCheckBig } from "lucide-react";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { ToastDestructive } from "./Toast";
import Loading from "./Loading";
import CreatePopOver from "./CreatePopOver";
import deleteElement from "../deleteElement";
import updateData from "../updateData";
import ModifyName from "./ModifyName";
import handleApiError from "@/HandleApiError";
import apiClient from "@/apiClient";

interface ChecklistProps {
  checkLists: Checklist[] | null;
  setCheckLists: (checkList: Checklist[]) => void;
  checkListPopUpCardId: string | undefined;
  showCompletedItems: boolean;
}

const CheckList: FC<ChecklistProps> = ({
  checkLists,
  setCheckLists,
  checkListPopUpCardId,
  showCompletedItems,
}) => {
  const [dataUpdatingError, setDataUpdatingError] = useState<Error | null>(
    null
  );
  const errorToastShown = dataUpdatingError;

  const [state, dispatch] = useReducer<Reducer<ButtonsState, ButtonsAction>>(
    disableButtonsReducer,
    initialButtonsState
  );
  const { showCreateButton } = state;
  const setshowCreateButton = (disableButton: boolean) =>
    dispatch({
      type: ActionTypes.SHOW_CREATE_BUTTON,
      payload: disableButton,
    });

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
                          checkList.id,
                          checkListIndex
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
                  createButton={showCreateButton}
                  setCreateButton={setshowCreateButton}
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
          createButton={showCreateButton}
          setCreateButton={setshowCreateButton}
          label="Checklist name"
          placeholder="Enter checklist name"
          buttonText="Create new checklist"
          children={
            <div className="my-1 bg-primary w-fit text-secondary mt-5 rounded-md p-2 h-fit flex gap-2 items-center">
              <p className="font-bold">Add Checklist</p>
            </div>
          }
        />
        <ToastDestructive errorMessage={errorToastShown} />
      </div>
    </>
  );

  async function handleCreateCheckList(checklistName: string) {
    const url = `cards/${checkListPopUpCardId}/checklists?name=${checklistName}&pos=bottom`;
    try {
      setshowCreateButton(true);
      const response = await apiClient.post<Checklist>(url);
      const createdCheckList = response.data;
      if (createdCheckList) {
        const newCheckList = [...(checkLists ? checkLists : []), response.data];
        setCheckLists(newCheckList);
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setshowCreateButton(false);
    }
  }

  async function handleCreateCheckItem(
    checkItemName: string,
    checklistId: string,
    checkListIndex: number
  ) {
    const url = `checklists/${checklistId}/checkItems?name=${checkItemName}&pos=bottom`;
    try {
      setshowCreateButton(true);
      const response = await apiClient.post<ChecklistItem>(url);
      const createdCheckItem = response.data;
      if (createdCheckItem) {
        const newChecklist = [...(checkLists ? checkLists : [])];
        let newCheckListItems = [...newChecklist[checkListIndex].checkItems];
        newCheckListItems = newCheckListItems ?? [];
        newCheckListItems.push(createdCheckItem);
        newChecklist[checkListIndex].checkItems = newCheckListItems;
        setCheckLists([...newChecklist]);
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setshowCreateButton(false);
    }
  }

  async function handleChecklistNameChange(
    inputValue: string,
    checklistId: string,
    checkListIndex: number
  ) {
    const url = `checklists/${checklistId}?name=${inputValue}`;
    try {
      const response = await apiClient.put<Checklist>(url);
      const updatedChecklist = response.data;
      if (updatedChecklist) {
        const newCheckList = [...(checkLists ? checkLists : [])];
        newCheckList[checkListIndex] = updatedChecklist;
        setCheckLists([...newCheckList]);
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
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
    const url = `cards/${cardId}/checklist/${checklistId}/checkItem/${itemId}`;
    try {
      const reponse = await updateData(url, { name: inputValue });
      if (reponse) {
        const newCheckList = [...(checkLists ? checkLists : [])];
        let newCheckListItems = [...newCheckList[checklistIndex].checkItems];
        newCheckListItems = newCheckListItems ?? [];
        newCheckListItems[checkItemIndex] = reponse;
        setCheckLists([...newCheckList]);
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }

  async function handleCheckBoxChange(
    itemId: string,
    checklistId: string,
    cardId: string | undefined,
    checklistIndex: number,
    checkItemIndex: number
  ) {
    const url = `cards/${cardId}/checklist/${checklistId}/checkItem/${itemId}`;
    try {
      const newCheckList = [...(checkLists ? checkLists : [])];
      const updatingState =
        newCheckList[checklistIndex].checkItems[checkItemIndex].state ===
        "complete"
          ? "incomplete"
          : "complete";

      await updateData(url, { state: updatingState });
      let newCheckListItems = [...newCheckList[checklistIndex].checkItems];
      newCheckListItems = newCheckListItems ?? [];
      newCheckListItems[checkItemIndex].state = updatingState;
      setCheckLists([...newCheckList]);
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }

  async function handleDeleteChecklist(checklistId: string) {
    const url = `cards/${checkListPopUpCardId}/checklists/${checklistId}`;
    try {
      const reponse = await deleteElement(url);
      if (reponse === 200) {
        const newCheckLists = checkLists
          ? checkLists.filter((checklist) => checklist.id !== checklistId)
          : [];
        setCheckLists([...newCheckLists]);
        if (dataUpdatingError) {
          return <div>Error occured {dataUpdatingError.message}</div>;
        }
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }

  async function handleDeleteCheckItem(
    checklistId: string,
    checkItemId: string,
    checkListIndex: number
  ) {
    const url = `checklists/${checklistId}/checkItems/${checkItemId}`;
    try {
      const response = await deleteElement(url);
      if (response === 200) {
        const newChecklist = [...(checkLists ? checkLists : [])];
        const newCheckListItems = [...newChecklist[checkListIndex].checkItems];
        newChecklist[checkListIndex].checkItems = newCheckListItems.filter(
          (item) => item.id !== checkItemId
        );
        setCheckLists([...newChecklist]);
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }

  function getCheckedItemsCount(checklistIndex: number): number {
    const checklist = checkLists ? checkLists[checklistIndex] : null;
    const checkedItems = checklist
      ? checklist.checkItems.filter((item) => item.state === "complete")
      : [];
    return Math.round(
      (checkedItems.length / (checklist ? checklist.checkItems.length : 1)) *
        100
    );
  }
};
export default CheckList;
