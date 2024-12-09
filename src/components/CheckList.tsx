/* eslint-disable react-hooks/rules-of-hooks */
import {
  ChecklistProps,
  customDispatch,
  disableButtonsReducer,
} from "../Interfaces";
import { FC, useReducer, useState } from "react";
import { CircleCheckBig } from "lucide-react";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { ToastDestructive } from "./Toast";
import {
  useCreateCheckitemMutation,
  useCreateChecklistMutation,
  useDeleteCheckitemMutation,
  useDeleteChecklistMutation,
  useGetAllChecklistsQuery,
  useUpdateCheckitemMutation,
  useUpdateChecklistNameMutation,
} from "./features/ChecklistApiSlice";
import Loading from "./Loading";
import CreatePopOver from "./CreatePopOver";
import ModifyName from "./ModifyName";
import handleApiError from "@/HandleApiError";

const CheckList: FC<ChecklistProps> = ({ checkListPopUpCardId }) => {
  if (!checkListPopUpCardId) {
    return;
  }
  const {
    data: checkLists,
    isLoading: checkListLoading,
    error: checkListError,
  } = useGetAllChecklistsQuery({
    cardId: checkListPopUpCardId,
    type: "Checklists",
  });

  const [createChecklist] = useCreateChecklistMutation();
  const [updateChecklistName] = useUpdateChecklistNameMutation();
  const [deleteChecklist] = useDeleteChecklistMutation();
  const [createCheckitem] = useCreateCheckitemMutation();
  const [deleteCheckitem] = useDeleteCheckitemMutation();
  const [updateCheckitem] = useUpdateCheckitemMutation();

  const [dataUpdatingError, setDataUpdatingError] = useState<Error | null>(
    null
  );
  const [showCompletedItems, dispatchCompletedButton] = useReducer(
    disableButtonsReducer,
    true
  );
  const setShowCompletedItems = (disableButton: boolean) =>
    customDispatch(disableButton, dispatchCompletedButton);
  const [showCreateButton, dispatchCreateButton] = useReducer(
    disableButtonsReducer,
    true
  );
  const setshowCreateButton = (disableButton: boolean) =>
    customDispatch(disableButton, dispatchCreateButton);

  const errorToastShown = dataUpdatingError || checkListError || null;

  return checkListLoading ? (
    <Loading />
  ) : (
    <>
      <div>
        <Button
          variant={"outline"}
          className="px-2 self-end"
          onClick={() => setShowCompletedItems(!showCompletedItems)}
        >
          {showCompletedItems ? "Hide completed items" : "Show completed items"}
        </Button>
        {checkLists?.length === 0 ? (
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
                        handleChecklistNameChange(inputValue, checkList.id)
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
                                  checkListPopUpCardId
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
                            handleDeleteCheckItem(checkList.id, item.id)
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
                    handleCreateCheckItem(checkItemName, checkList.id)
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
      await createChecklist({
        url: url,
        cardId: checkListPopUpCardId,
        type: "Checklist",
      });
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setshowCreateButton(false);
    }
  }

  async function handleDeleteChecklist(checklistId: string) {
    try {
      await deleteChecklist({
        checklistId: checklistId,
        cardId: checkListPopUpCardId,
      });
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }
  async function handleChecklistNameChange(
    inputValue: string,
    checklistId: string
  ) {
    try {
      await updateChecklistName({
        checklistId: checklistId,
        cardId: checkListPopUpCardId,
        newName: inputValue,
      });
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }

  async function handleCreateCheckItem(
    checkItemName: string,
    checklistId: string
  ) {
    const url = `checklists/${checklistId}/checkItems?name=${checkItemName}&pos=bottom`;
    try {
      setshowCreateButton(true);
      await createCheckitem({
        url: url,
        checklistId: checklistId,
        cardId: checkListPopUpCardId,
        type: "Checklist",
      });
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setshowCreateButton(false);
    }
  }

  async function handleCheckItemNameChange(
    inputValue: string,
    itemId: string,
    checklistId: string,
    cardId: string | undefined
  ) {
    try {
      await updateCheckitem({
        checklistId: checklistId,
        cardId: cardId,
        itemId: itemId,
        property: "name",
        value: inputValue,
      });
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }

  async function handleCheckBoxChange(
    itemId: string,
    checklistId: string,
    checklistIndex: number,
    checkItemIndex: number
  ) {
    try {
      const newCheckList = [...(checkLists ? checkLists : [])];
      const updatingState =
        newCheckList[checklistIndex].checkItems[checkItemIndex].state ===
        "complete"
          ? "incomplete"
          : "complete";
      // console.log(updatingState);
      await updateCheckitem({
        itemId: itemId,
        checklistId: checklistId,
        cardId: checkListPopUpCardId,
        property: "state",
        value: updatingState,
      });
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }

  async function handleDeleteCheckItem(
    checklistId: string,
    checkItemId: string
  ) {
    try {
      await deleteCheckitem({
        checkitemId: checkItemId,
        checklistId: checklistId,
        cardId: checkListPopUpCardId,
      });
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }

  function getCheckedItemsCount(checklistIndex: number): number {
    const checklist = checkLists ? checkLists[checklistIndex] : null;
    const checkitems = checklist?.checkItems;
    if (!checkitems) return 0;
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
