import { FC, useState } from "react";
import { Pen } from "lucide-react";
import updateData from "../updateData";
import ModifyName from "./ModifyName";
import { useOpenCheckListPopUp } from "./CheckListPopProvider";
import handleApiError from "@/HandleApiError";
import { Card, List } from "./Boards";
import { ToastDestructive } from "./Toast";

interface ListProps {
  card: Card;
  list: List;
}

const SingleCard: FC<ListProps> = ({ card, list }) => {
  const [canModifyName, setCanModifyName] = useState(false);
  const [dataUpdatingError, setDataUpdatingError] = useState<Error | null>(
    null
  );
  const { openCheckListPopUp } = useOpenCheckListPopUp();
  const errorToastShown = dataUpdatingError;

  return (
    <div
      className={`flex items-center justify-between border-[1px] ${
        canModifyName && "border-primary"
      } hover:border-[1px] rounded-md hover:border-primary p-1 user-none`}
      onClick={(e) => openCheckListPopUp(e, card, list)}
    >
      <ModifyName
        name={card.name}
        handleInputChange={handleCardNameChange}
        classes={`focus-visible:ring-0 ${
          !canModifyName && "pointer-events-none"
        }`}
        textWidth={0}
        isFocus={canModifyName}
        children={
          <Pen
            size={16}
            onClick={() => setCanModifyName((prev) => !prev)}
            className="cursor-pointer"
          />
        }
      />
      <ToastDestructive errorMessage={errorToastShown} />
    </div>
  );

  async function handleCardNameChange(inputValue: string) {
    if (card.name === inputValue) {
      setCanModifyName(false);
      return;
    }
    try {
      await updateData(`cards/${card.id}`, {
        name: inputValue,
      });
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setCanModifyName(false);
    }
  }
};

export default SingleCard;
