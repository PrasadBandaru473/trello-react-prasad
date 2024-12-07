import { Reducer, useEffect, useReducer } from "react";
import apiClient from "./apiClient";
import {
  dataReducer,
  FetchAction,
  FetchActionTypes,
  State,
  UseFetchDataResult,
} from "./Interfaces";

function useFetchData<T>(url: string | null): UseFetchDataResult<T> {
  const initialState: State<T> = {
    data: null,
    error: null,
    isLoading: true,
  };

  const [state, dispatch] = useReducer<Reducer<State<T>, FetchAction<T>>>(
    dataReducer,
    initialState
  );
  const { data, error, isLoading } = state;
  const setData = (newData: T | null) => {
    dispatch({ type: FetchActionTypes.SET_DATA, payload: newData });
  };
  useEffect(() => {
    if (!url) return;
    const fetchData = async () => {
      dispatch({ type: FetchActionTypes.FETCH_START });
      try {
        const response = await apiClient.get<T>(url);
        dispatch({
          type: FetchActionTypes.FETCH_SUCCESS,
          payload: response.data,
        });
      } catch (err) {
        dispatch({
          type: FetchActionTypes.FETCH_ERROR,
          payload: err instanceof Error ? err : new Error("Unknown error"),
        });
      }
    };

    fetchData();
  }, [url]);

  return {
    data,
    error,
    isLoading,
    setData,
  };
}

export default useFetchData;
