import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "./ui/button";
import { Clipboard, X } from "lucide-react";

interface HasId {
  id: string;
  name: string;
}

interface ClosedElementsPopUpProps<T extends HasId> {
  buttonsDisbaled: boolean;
  handleReopen: (id: string) => void;
  handleDelete: (id: string) => void;
  ElementArray: T[] | null;
  heading: string;
}

const ClosedElementsPopUp = <T extends HasId>({
  buttonsDisbaled,
  handleReopen,
  handleDelete,
  ElementArray,
  heading,
}: ClosedElementsPopUpProps<T>) => {
  return (
    <AlertDialog>
      <AlertDialogTrigger className="bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 rounded-md">
        {heading}
      </AlertDialogTrigger>
      <AlertDialogContent className="select-none mt-40 !max-h-[80%] overflow-y-scroll scrollbar-hide">
        <AlertDialogHeader>
          <AlertDialogTitle>
            <div className="flex justify-between items-center">
              <div className="flex gap-2 items-center">
                <Clipboard />
                <h2>{heading}</h2>
              </div>
              <AlertDialogCancel disabled={buttonsDisbaled}>
                <X />
              </AlertDialogCancel>
            </div>
          </AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription />
        {ElementArray?.map((element) => {
          return (
            <div key={element.id} className="flex justify-between max-w-lg">
              <div className="bg-secondary w-1/2 text-secondary-foreground rounded-md px-3 py-3 overflow-y-hidden truncate">
                {element?.name}
              </div>
              <div className="flex gap-2">
                <Button
                  variant={"outline"}
                  disabled={buttonsDisbaled}
                  onClick={() => handleReopen(element.id)}
                >
                  Reopen
                </Button>
                <Button
                  variant={"destructive"}
                  onClick={() => handleDelete(element.id)}
                  disabled={buttonsDisbaled}
                >
                  Delete
                </Button>
              </div>
            </div>
          );
        })}
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ClosedElementsPopUp;
