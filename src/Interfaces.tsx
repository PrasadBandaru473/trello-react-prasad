export enum ActionTypes {
  SHOW_ALL_BUTTONS = "SHOW_ALL_BUTTONS",
  SHOW_CREATE_BUTTON = "SHOW_CREATE_BUTTON",
}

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

export type ButtonsAction =
  | { type: ActionTypes.SHOW_ALL_BUTTONS; payload: boolean }
  | { type: ActionTypes.SHOW_CREATE_BUTTON; payload: boolean };

export interface ButtonsState {
  showAllButtons: boolean;
  showCreateButton: boolean;
}

export const initialButtonsState: ButtonsState = {
  showAllButtons: false,
  showCreateButton: true,
};

export function disableButtonsReducer(
  state: ButtonsState,
  action: ButtonsAction
) {
  switch (action.type) {
    case ActionTypes.SHOW_ALL_BUTTONS:
      return { ...state, showAllButtons: action.payload };
    case ActionTypes.SHOW_CREATE_BUTTON:
      return { ...state, showCreateButton: action.payload };
  }
}
