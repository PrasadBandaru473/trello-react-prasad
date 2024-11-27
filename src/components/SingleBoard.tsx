import { useParams } from "react-router-dom";
import { Skeleton } from "./ui/skeleton";
import SingleList from "@/components/SingleList";
import useFetchData from "@/useFetchData";
import { Separator } from "./ui/separator";
import { Button } from "./ui/button";

interface List {
  id: string;
  name: string;
  closed: boolean;
  pos: number;
}

interface Board {
  id: string;
  name: string;
  closed: boolean;
}

const API_KEY = "YOUR_TRELLO_API_KEY";
const TOKEN =
  "YOUR_TRELLO_TOKEN";
const SingleBoard = () => {
  const boardId = useParams().boardId;
  const boardURL = `https://api.trello.com/1/boards/${boardId}?key=${API_KEY}&token=${TOKEN}`;
  const {
    data: boardData,
    error: boardError,
    isLoading: boardLoading,
  } = useFetchData<Board>(boardURL);
  const URL = `https://api.trello.com/1/boards/${boardId}/lists?key=${API_KEY}&token=${TOKEN}`;
  const { data, error, isLoading } = useFetchData<List[]>(URL);
  if (error) {
    return <div>Error occured: {error.message}</div>;
  }

  if (boardError) {
    return <div>Error occured: {boardError.message}</div>;
  }
  return (
    <>
      {isLoading || boardLoading || data?.length === 0 ? (
        <div className="mt-5">
          <div className="flex flex-col space-y-3">
            <Skeleton className="h-[125px] w-[250px] rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-[250px]" />
              <Skeleton className="h-4 w-[200px]" />
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-10">
          <h1 className="font-bold text-xl">{boardData?.name}</h1>
          <div className="flex gap-2 mt-5 overflow-x-scroll scrollbar-hide">
            {data?.map((list) => {
              return <SingleList key={list.id} list={list} />;
            })}
          </div>
          <Separator className="my-5" />
          <Button>Close Board</Button>
        </div>
      )}
    </>
  );
};

export default SingleBoard;
