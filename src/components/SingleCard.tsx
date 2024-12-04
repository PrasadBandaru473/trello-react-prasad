import { FC, useState } from "react";
import { Pen } from "lucide-react";
import updateData from "../updateData";
import ModifyName from "./ModifyName";
import { useOpenCheckListPopUp } from "./CheckListPopProvider";
import handleApiError from "@/HandleApiError";
import { Card, List } from "./Boards";

interface ListProps {
  card: Card;
  list: List;
}

const API_KEY = "YOUR_TRELLO_API_KEY";
const TOKEN =
  "YOUR_TRELLO_TOKEN";

const SingleCard: FC<ListProps> = ({ card, list }) => {
  const [canModifyName, setCanModifyName] = useState(false);
  const [dataUpdatingError, setDataUpdatingError] = useState<Error | null>(
    null
  );
  const { openCheckListPopUp } = useOpenCheckListPopUp();

  if (dataUpdatingError) {
    return <div>Error occured {dataUpdatingError.message}</div>;
  }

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
    </div>
  );

  async function handleCardNameChange(inputValue: string) {
    if (card.name === inputValue) {
      setCanModifyName(false);
      return;
    }
    try {
      await updateData(
        `https://api.trello.com/1/cards/${card.id}?key=${API_KEY}&token=${TOKEN}`,
        {
          name: inputValue,
        }
      );
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setCanModifyName(false);
    }
  }
};

export default SingleCard;
