import axios from "axios";
import { useEffect, useState } from "react";

interface Board {
  id: string;
  name: string;
  closed: boolean;
}

const useFetchData = (url: string) => {
  const [data, setData] = useState<Board[]>([]);
  const [error, setError] = useState<Error | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    if (!url) {
      return;
    }
    (async () => {
      try {
        setIsLoading(false);
        const response = await axios.get<Board[]>(url);
        setData(response.data);
      } catch (error) {
        setError(error instanceof Error ? error : new Error("Unknown error"));
      } finally {
        setIsLoading(false);
      }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, error, isLoading };
};

export default useFetchData;
