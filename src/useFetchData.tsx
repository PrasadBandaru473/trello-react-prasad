import { useState, useEffect } from "react";
import axios from "axios";

// Define the return type for the hook
type UseFetchDataResult<T> = {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
};

// Custom hook to fetch data
function useFetchData<T>(url: string): UseFetchDataResult<T> {
  const [data, setData] = useState<T | null>(null); // Start with null data
  const [error, setError] = useState<Error | null>(null); // Handle errors
  const [isLoading, setIsLoading] = useState<boolean>(true); // Loading state

  useEffect(() => {
    if (!url) return; // If no URL, return early

    const fetchData = async () => {
      setIsLoading(true); // Start loading
      try {
        const response = await axios.get<T>(url); // Fetch data and type it as T
        setData(response.data); // Set the fetched data
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Unknown error")); // Handle error
      } finally {
        setIsLoading(false); // Stop loading
      }
    };

    fetchData(); // Call fetch function
  }, [url]); // Re-run when the URL changes

  return { data, error, isLoading }; // Return the state
}

export default useFetchData;
