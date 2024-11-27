import useFetchData from "@/useFetchData";
import { FC } from "react";
import { Skeleton } from "./ui/skeleton";

interface List {
  id: string;
  name: string;
  closed: boolean;
  pos: number;
}

interface ListProps {
  list: List;
}

interface Card {
  id: string;
  name: string;
}

const API_KEY = "YOUR_TRELLO_API_KEY";
const TOKEN =
  "YOUR_TRELLO_TOKEN";

const SingleList: FC<ListProps> = ({ list }) => {
  const URL = `https://api.trello.com/1/lists/${list.id}/cards?fields=id,name&key=${API_KEY}&token=${TOKEN}`;
  const { data, error, isLoading } = useFetchData<Card[]>(URL);
  if (error) {
    return <div>Error occured: {error.message}</div>;
  }
  return (
    <>
      {isLoading ? (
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
        <div className="my-10 mx-3 bg-secondary mt-5 rounded-md p-1 min-w-56">
          <h1 className="p-3 font-bold">{list.name}</h1>
          <div className="flex flex-col gap-2 p-1">
            {data?.map((card) => {
              return (
                <div key={card.id} className="bg-background p-2 rounded-md">
                  {card.name}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
};

export default SingleList;
