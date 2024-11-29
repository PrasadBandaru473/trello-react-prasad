import { useState, useEffect } from "react";
import axios from "axios";

type UseFetchDataResult<T> = {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
};

function useFetchData<T>(url: string | null): UseFetchDataResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!url) return;

    const fetchData = async () => {
      setIsLoading(true);
      try {
        const response = await axios.get<T>(url);
        setData(response.data);
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Unknown error"));
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [url]);

  return { data, error, isLoading };
}

export default useFetchData;
