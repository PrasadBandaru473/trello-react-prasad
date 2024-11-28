import { FC, useState } from "react";
import { Pen } from "lucide-react";
import updateData from "../updateData";
import ModifyName from "./ModifyName";

interface Card {
  id: string;
  name: string;
  closed: boolean;
}
interface ListProps {
  card: Card;
}

const API_KEY = "YOUR_TRELLO_API_KEY";
const TOKEN =
  "YOUR_TRELLO_TOKEN";

const SingleCard: FC<ListProps> = ({ card }) => {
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
    console.log(data);
    if (data instanceof Error) {
      setDataUpdatingError(data);
    }
  }

  if (dataUpdatingError) {
    return <div>Error occured {dataUpdatingError.message}</div>;
  }
  return (
    <div className="flex items-center justify-between">
      <ModifyName
        name={card.name}
        handleInputChange={handleCardNameChange}
        classes={`${!canModifyName && "pointer-events-none"}`}
        textWidth={0}
        isFocus={canModifyName}
        children={
          <Pen
            size={16}
            onClick={() => setCanModifyName(true)}
            className="cursor-pointer"
          />
        }
      />
    </div>
  );
};

export default SingleCard;
