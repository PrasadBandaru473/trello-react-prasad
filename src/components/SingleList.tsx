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
import handleApiError from "@/HandleApiError";
import { Card, List } from "./Boards";

interface ListProps {
  list: List;
  handleCloseList: (id: string) => void;
  buttonsDisbaled: boolean;
}

const API_KEY = "YOUR_TRELLO_API_KEY";
const TOKEN =
  "YOUR_TRELLO_TOKEN";

const SingleList: FC<ListProps> = ({
  list,
  handleCloseList,
  buttonsDisbaled,
}) => {
  const URL = `https://api.trello.com/1/lists/${list.id}/cards?fields=id,name,idList,closed&key=${API_KEY}&token=${TOKEN}`;
  const { data, error, isLoading } = useFetchData<Card[]>(URL);
  const [createCardButton, setCreateCardButton] = useState(true);
  const [cards, setCards] = useState<Card[]>([]);
  const [dataChangingError, setDataUpdatingError] = useState<Error | null>(
    null
  );

  useEffect(() => {
    if (data) {
      setCards(data.filter((list) => !list.closed));
    }
  }, [data]);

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
        <div className="my-10 mx-3 bg-secondary mt-5 rounded-md p-1 lg:min-w-56 sm:min-w-40 md:min-w-48 h-fit">
          <div className="flex items-center justify-between p-3 gap-2">
            <ModifyName
              name={list?.name || ""}
              handleInputChange={handleListNameChange}
              classes="!text-xl truncate"
              textWidth={0}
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
                  <SingleCard card={card} list={list} />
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

  async function handleCreateCard(cardName: string) {
    const url = `https://api.trello.com/1/cards?name=${cardName}&idList=${list.id}&pos=bottom&key=${API_KEY}&token=${TOKEN}`;
    try {
      setCreateCardButton(true);
      const response = await axios.post<Card>(url);
      const createdList = response.data;
      if (createdList) {
        setCards((prevcards) => [...prevcards, createdList]);
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setCreateCardButton(false);
    }
  }

  async function handleListNameChange(inputValue: string) {
    try {
      await updateData(
        `https://api.trello.com/1/lists/${list.id}?key=${API_KEY}&token=${TOKEN}`,
        {
          name: inputValue,
        }
      );
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }
};

export default SingleList;
