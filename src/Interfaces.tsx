export interface Board {
  id: string;
  name: string;
  closed: boolean;
}

export interface List {
  id: string;
  name: string;
  closed: boolean;
  pos: number;
  idBoard: string;
}

export interface Card {
  id: string;
  name: string;
  closed: boolean;
  idList: string;
}

export interface ChecklistItem {
  id: string;
  name: string;
  nameData: {
    emoji: Record<string, unknown>;
  };
  pos: number;
  state: "incomplete" | "complete";
  due: string | null;
  dueReminder: number;
  idMember: string | null;
  idChecklist: string;
}

export interface Checklist {
  id: string;
  name: string;
  idBoard: string;
  idCard: string;
  pos: number;
  checkItems: ChecklistItem[];
}

export interface ChecklistProps {
  checkLists: Checklist[] | null;
  setCheckLists: (checkList: Checklist[]) => void;
  checkListPopUpCardId: string | undefined;
  showCompletedItems: boolean;
}

export interface State<T> {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
}

export interface UseFetchDataResult<T> {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
  setData: (newData: T | null) => void;
}


export enum FetchActionTypes {
  FETCH_START = "FETCH_START",
  FETCH_SUCCESS = "FETCH_SUCCESS",
  FETCH_ERROR = "FETCH_ERROR",
  SET_DATA = "SET_DATA",
}

export enum ButtonActionTypes {
  ENABLE_BUTTON = "SHOW_BUTTON",
  DISABLE_BUTTON = "DISABLE_BUTTON",
}

export type ButtonsAction =
| { type: ButtonActionTypes.ENABLE_BUTTON }
| { type: ButtonActionTypes.DISABLE_BUTTON };

export type FetchAction<T> =
| { type: FetchActionTypes.FETCH_START }
| { type: FetchActionTypes.FETCH_SUCCESS; payload: T }
| { type: FetchActionTypes.FETCH_ERROR; payload: Error }
| { type: FetchActionTypes.SET_DATA; payload: T | null };

export function disableButtonsReducer(
  state: boolean,
  action: ButtonsAction
): boolean {
  switch (action.type) {
    case ButtonActionTypes.ENABLE_BUTTON:
      return false;
    case ButtonActionTypes.DISABLE_BUTTON:
      return true;
    default:
      return state;
  }
}


export function dataReducer<T>(state: State<T>, action: FetchAction<T>): State<T> {
  switch (action.type) {
    case FetchActionTypes.FETCH_START:
      return { ...state, isLoading: true, error: null };
    case FetchActionTypes.FETCH_SUCCESS:
      return { ...state, data: action.payload, isLoading: false };
    case FetchActionTypes.FETCH_ERROR:
      return { ...state, error: action.payload, isLoading: false };
    case FetchActionTypes.SET_DATA:
      return { ...state, data: action.payload };
    default:
      return state;
  }
}

export const customDispatch = (
  disableButton: boolean,
  dispatchFunction: React.Dispatch<ButtonsAction>
) => {
  const dispatchType = disableButton
    ? ButtonActionTypes.DISABLE_BUTTON
    : ButtonActionTypes.ENABLE_BUTTON;
  dispatchFunction({ type: dispatchType });
};