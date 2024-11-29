import React, { FC, useState } from "react";
import { Pen } from "lucide-react";
import updateData from "../updateData";
import ModifyName from "./ModifyName";

interface Card {
  id: string;
  name: string;
  closed: boolean;
  idList: string;
}

interface ListProps {
  card: Card;
  openCheckListPopUp: (e: React.MouseEvent<HTMLDivElement>, card: Card) => void;
}

const API_KEY = "YOUR_TRELLO_API_KEY";
const TOKEN =
  "YOUR_TRELLO_TOKEN";

const SingleCard: FC<ListProps> = ({ card, openCheckListPopUp }) => {
  const [canModifyName, setCanModifyName] = useState(false);
  const [dataUpdatingError, setDataUpdatingError] = useState<Error | null>(
    null
  );

  async function handleCardNameChange(inputValue: string) {
    if (card.name === inputValue) {
      setCanModifyName(false);
      return;
    }
    const data = await updateData(
      `https://api.trello.com/1/cards/${card.id}?key=${API_KEY}&token=${TOKEN}`,
      {
        name: inputValue,
      }
    );
    setCanModifyName(false);
    if (data instanceof Error) {
      setDataUpdatingError(data);
    }
  }

  if (dataUpdatingError) {
    return <div>Error occured {dataUpdatingError.message}</div>;
  }
  return (
    <div
      className={`flex items-center justify-between border-[1px] ${
        canModifyName && "border-primary"
      } hover:border-[1px] rounded-md hover:border-primary p-1 user-none`}
      onClick={(e) => openCheckListPopUp(e, card)}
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
};

export default SingleCard;
