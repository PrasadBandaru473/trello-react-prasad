import { FC, useEffect, useState } from "react";
import { Archive, Plus } from "lucide-react";
import { Button } from "./ui/button";
import useFetchData from "@/useFetchData";
import axios from "axios";
import Loading from "./Loading";
import CreatePopOver from "./CreatePopOver";
import ModifyName from "./ModifyName";
import updateData from "../updateData";
import SingleCard from "./SingleCard";

interface List {
  id: string;
  name: string;
  closed: boolean;
  pos: number;
  idBoard: string;
}

interface ListProps {
  list: List;
  handleCloseList: (id: string) => void;
  buttonsDisbaled: boolean;
  openCheckListPopUp: (e: React.MouseEvent<HTMLDivElement>, card: Card) => void;
}

interface Card {
  id: string;
  name: string;
  closed: boolean;
  idList: string;
}

const API_KEY = "YOUR_TRELLO_API_KEY";
const TOKEN =
  "YOUR_TRELLO_TOKEN";

const SingleList: FC<ListProps> = ({
  list,
  handleCloseList,
  buttonsDisbaled,
  openCheckListPopUp,
}) => {
  const URL = `https://api.trello.com/1/lists/${list.id}/cards?fields=id,name,idList,closed&key=${API_KEY}&token=${TOKEN}`;
  const { data, error, isLoading } = useFetchData<Card[]>(URL);
  const [createCardButton, setCreateCardButton] = useState(true);
  const [cards, setCards] = useState<Card[]>([]);
  const [dataChangingError, setDataChangingError] = useState<Error | null>();

  useEffect(() => {
    if (data) {
      setCards(data.filter((list) => !list.closed));
    }
  }, [data]);

  async function createCard(cardName: string) {
    const url = `https://api.trello.com/1/cards?name=${cardName}&idList=${list.id}&pos=bottom&key=${API_KEY}&token=${TOKEN}`;
    try {
      setCreateCardButton(true);
      const response = await axios.post<Card>(url);
      return response.data;
    } catch (error) {
      console.error(
        "Error creating Card:",
        error instanceof Error ? error.message : new Error("Unknown Error")
      );
    } finally {
      setCreateCardButton(false);
    }
  }

  async function handleCreateCard(cardName: string) {
    const createdList = await createCard(cardName);
    if (createdList) {
      setCards((prevcards) => [...prevcards, createdList]);
    }
  }

  async function handleListNameChange(inputValue: string) {
    const data = await updateData(
      `https://api.trello.com/1/lists/${list.id}?key=${API_KEY}&token=${TOKEN}`,
      {
        name: inputValue,
      }
    );
    if (data instanceof Error) {
      setDataChangingError(data);
    }
  }

  if (error) {
    return <div>Error occured: {error.message}</div>;
  }
  if (dataChangingError) {
    return <div>Error occured: {dataChangingError.message}</div>;
  }
  return (
    <>
      {isLoading ? (
        <Loading />
      ) : (
        <div className="my-10 mx-3 bg-secondary mt-5 rounded-md p-1 min-w-56 h-fit">
          <div className="flex items-center justify-between p-3">
            <ModifyName
              name={list?.name || ""}
              handleInputChange={handleListNameChange}
              classes="!text-xl truncate"
              textWidth={6}
              isFocus={false}
              children={""}
            />
            <Button
              variant={"default"}
              className="p-3"
              onClick={() => handleCloseList(list.id)}
              disabled={buttonsDisbaled}
            >
              <Archive size={16} />
            </Button>
          </div>
          <div className="flex flex-col gap-2">
            {cards?.map((card) => {
              return (
                <div key={card.id} className="bg-background rounded-md">
                  <SingleCard
                    card={card}
                    openCheckListPopUp={openCheckListPopUp}
                  />
                </div>
              );
            })}
            <CreatePopOver
              handleCreate={handleCreateCard}
              createButton={createCardButton}
              setCreateButton={setCreateCardButton}
              label="Card name"
              placeholder="Enter Card name"
              buttonText="Create new Card"
              children={
                <div className="flex items-center gap-2 bg-background p-2 rounded-md">
                  <Plus />
                  <p className="font-bold">Add another card</p>
                </div>
              }
            />
          </div>
        </div>
      )}
    </>
  );
};

export default SingleList;
