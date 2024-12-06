import { Reducer, useEffect, useReducer } from "react";
import apiClient from "./apiClient";

enum ActionTypes {
  FETCH_START = "FETCH_START",
  FETCH_SUCCESS = "FETCH_SUCCESS",
  FETCH_ERROR = "FETCH_ERROR",
  SET_DATA = "SET_DATA",
}

interface State<T> {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
}

interface UseFetchDataResult<T> {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
  setData: (newData: T | null) => void;
}

type Action<T> =
  | { type: ActionTypes.FETCH_START }
  | { type: ActionTypes.FETCH_SUCCESS; payload: T }
  | { type: ActionTypes.FETCH_ERROR; payload: Error }
  | { type: ActionTypes.SET_DATA; payload: T | null };

function dataReducer<T>(state: State<T>, action: Action<T>): State<T> {
  switch (action.type) {
    case ActionTypes.FETCH_START:
      return { ...state, isLoading: true, error: null };
    case ActionTypes.FETCH_SUCCESS:
      return { ...state, data: action.payload, isLoading: false };
    case ActionTypes.FETCH_ERROR:
      return { ...state, error: action.payload, isLoading: false };
    case ActionTypes.SET_DATA:
      return { ...state, data: action.payload };
    default:
      return state;
  }
}

function useFetchData<T>(url: string | null): UseFetchDataResult<T> {
  const initialState: State<T> = {
    data: null,
    error: null,
    isLoading: true,
  };

  const [state, dispatch] = useReducer<Reducer<State<T>, Action<T>>>(
    dataReducer,
    initialState
  );
  const { data, error, isLoading } = state;
  const setData = (newData: T | null) => {
    dispatch({ type: ActionTypes.SET_DATA, payload: newData });
  };
  useEffect(() => {
    if (!url) return;
    const fetchData = async () => {
      dispatch({ type: ActionTypes.FETCH_START });
      try {
        const response = await apiClient.get<T>(url);
        dispatch({ type: ActionTypes.FETCH_SUCCESS, payload: response.data });
      } catch (err) {
        dispatch({
          type: ActionTypes.FETCH_ERROR,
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
