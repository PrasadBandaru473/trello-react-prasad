import { FC, useReducer, useState } from "react";
import { Pen } from "lucide-react";
import { useOpenCheckListPopUp } from "./CheckListPopProvider";
import {
  Card,
  customDispatch,
  disableButtonsReducer,
  List,
} from "../Interfaces";
import { ToastDestructive } from "./Toast";
import ModifyName from "./ModifyName";
import handleApiError from "@/HandleApiError";
import { useUpdateCardNameMutation } from "./features/CardsApiSlice";

interface ListProps {
  card: Card;
  list: List;
}

const SingleCard: FC<ListProps> = ({ card, list }) => {
  const [updateCardName] = useUpdateCardNameMutation();
  const [dataUpdatingError, setDataUpdatingError] = useState<Error | null>(
    null
  );
  const [canModifyName, dispatchCreateButton] = useReducer(
    disableButtonsReducer,
    false
  );
  const setCanModifyName = (disableButton: boolean) =>
    customDispatch(disableButton, dispatchCreateButton);
  const { openCheckListPopUp } = useOpenCheckListPopUp();
  const errorToastShown = dataUpdatingError;

  return (
    <div
      className={`flex items-center justify-between border-[1px] cursor-pointer ${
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
            onClick={() => setCanModifyName(!canModifyName)}
            className="cursor-pointer"
          />
        }
      />
      <ToastDestructive errorMessage={errorToastShown} />
    </div>
  );

  async function handleCardNameChange(inputValue: string) {
    try {
      await updateCardName({ cardId: card.id, newName: inputValue });
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setCanModifyName(false);
    }
  }
};

export default SingleCard;
