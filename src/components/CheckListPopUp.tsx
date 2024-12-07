import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { X } from "lucide-react";
import { useOpenCheckListPopUp } from "./CheckListPopProvider";
import { useReducer } from "react";
import { Button } from "./ui/button";
import {
  Checklist,
  customDispatch,
  disableButtonsReducer,
} from "../Interfaces";
import { ToastDestructive } from "./Toast";
import CheckList from "./CheckList";
import useFetchData from "@/useFetchData";
import Loading from "./Loading";

const CheckListPopUp = () => {
  const { isCheckListPopUpOpen, closeCheckListPopUp, activeCard, activeList } =
    useOpenCheckListPopUp();
  const [showCompletedItems, dispatchCreateButton] = useReducer(
    disableButtonsReducer,
    true
  );
  const setShowCompletedItems = (disableButton: boolean) =>
    customDispatch(disableButton, dispatchCreateButton);
  const checkListsURL = `cards/${activeCard?.id}/checklists`;
  const {
    data: checkLists,
    isLoading: checkListLoading,
    error: checkListError,
    setData: setCheckLists,
  } = useFetchData<Checklist[] | null>(activeCard?.id ? checkListsURL : null);
  const errorToastShown = checkListError;
  console.log("checklist", isCheckListPopUpOpen);
  return (
    <AlertDialog open={isCheckListPopUpOpen}>
      <AlertDialogContent className="select-none mt-40 !max-h-[80%] overflow-y-scroll scrollbar-hide">
        <AlertDialogHeader className="flex w-full flex-row justify-between items-center truncate">
          <div className="max-w-sm overflow-hidden">
            <AlertDialogTitle className="truncate">
              {activeCard?.name}
            </AlertDialogTitle>
            <AlertDialogDescription className="truncate">
              in list <strong>{activeList?.name}</strong>
            </AlertDialogDescription>
          </div>
          <AlertDialogCancel onClick={closeCheckListPopUp}>
            <X />
          </AlertDialogCancel>
        </AlertDialogHeader>
        {checkListLoading ? (
          <Loading />
        ) : (
          <div className="flex flex-col">
            {checkLists && (
              <Button
                variant={"outline"}
                className="px-2 self-end"
                onClick={() => setShowCompletedItems(!showCompletedItems)}
              >
                {showCompletedItems
                  ? "Hide completed items"
                  : "Show completed items"}
              </Button>
            )}

            <CheckList
              checkLists={checkLists}
              setCheckLists={setCheckLists}
              showCompletedItems={showCompletedItems}
              checkListPopUpCardId={activeCard?.id}
            />
          </div>
        )}
      </AlertDialogContent>
      <ToastDestructive errorMessage={errorToastShown} />
    </AlertDialog>
  );
};

export default CheckListPopUp;
