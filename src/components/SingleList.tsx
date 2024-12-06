import { FC, Reducer, useReducer, useState } from "react";
import {
  ActionTypes,
  ButtonsAction,
  ButtonsState,
  Card,
  disableButtonsReducer,
  initialButtonsState,
  List,
} from "../Interfaces";
import { Archive, Plus } from "lucide-react";
import { Button } from "./ui/button";
import { ToastDestructive } from "./Toast";
import useFetchData from "@/useFetchData";
import Loading from "./Loading";
import CreatePopOver from "./CreatePopOver";
import ModifyName from "./ModifyName";
import updateData from "../updateData";
import SingleCard from "./SingleCard";
import handleApiError from "@/HandleApiError";
import apiClient from "@/apiClient";

interface ListProps {
  list: List;
  handleCloseList: (id: string) => void;
  buttonsDisbaled: boolean;
}

const SingleList: FC<ListProps> = ({
  list,
  handleCloseList,
  buttonsDisbaled,
}) => {
  const URL = `lists/${list.id}/cards?fields=id,name,idList,closed`;
  const { data, error, isLoading, setData } = useFetchData<Card[]>(URL);
  const [dataChangingError, setDataUpdatingError] = useState<Error | null>(
    null
  );
  const errorToastShown = error || dataChangingError;

  const [state, dispatch] = useReducer<Reducer<ButtonsState, ButtonsAction>>(
    disableButtonsReducer,
    initialButtonsState
  );
  const { showCreateButton } = state;
  const setshowCreateButton = (disableButton: boolean) =>
    dispatch({
      type: ActionTypes.SHOW_CREATE_BUTTON,
      payload: disableButton,
    });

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
            {data?.map((card) => {
              return (
                <div key={card.id} className="bg-background rounded-md">
                  <SingleCard card={card} list={list} />
                </div>
              );
            })}
            <CreatePopOver
              handleCreate={handleCreateCard}
              createButton={showCreateButton}
              setCreateButton={setshowCreateButton}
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
          <ToastDestructive errorMessage={errorToastShown} />
        </div>
      )}
    </>
  );

  async function handleCreateCard(cardName: string) {
    const url = `cards?name=${cardName}&idList=${list.id}&pos=bottom`;
    try {
      setshowCreateButton(true);
      const response = await apiClient.post<Card>(url);
      const createdList = response.data;
      if (createdList) {
        const newCard = [...(data ? data : []), response.data];
        setData(newCard);
      }
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    } finally {
      setshowCreateButton(false);
    }
  }

  async function handleListNameChange(inputValue: string) {
    try {
      await updateData(`lists/${list.id}`, {
        name: inputValue,
      });
    } catch (error) {
      handleApiError(error, setDataUpdatingError);
    }
  }
};

export default SingleList;
