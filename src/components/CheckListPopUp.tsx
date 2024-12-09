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
import CheckList from "./CheckList";
const CheckListPopUp = () => {
  const { isCheckListPopUpOpen, closeCheckListPopUp, activeCard, activeList } =
    useOpenCheckListPopUp();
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
        <div className="flex flex-col">
          <CheckList checkListPopUpCardId={activeCard?.id} />
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CheckListPopUp;
