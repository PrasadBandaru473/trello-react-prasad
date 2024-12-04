import { createContext, useContext, useState, ReactNode, FC } from "react";

interface Card {
  id: string;
  name: string;
  closed: boolean;
  idList: string;
}

interface List {
  id: string;
  name: string;
  closed: boolean;
}

interface OpenCheckListPopUpContextProps {
  openCheckListPopUp: (
    e: React.MouseEvent<HTMLDivElement>,
    card: Card,
    list: List
  ) => void;
  closeCheckListPopUp: () => void;
  isCheckListPopUpOpen: boolean;
  activeCard: Card | null;
  activeList: List | null;
}

const OpenCheckListPopUpContext = createContext<
  OpenCheckListPopUpContextProps | undefined
>(undefined);

export const OpenCheckListPopUpProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [isCheckListPopUpOpen, setCheckListPopUpOpen] = useState(false);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [activeList, setActiveList] = useState<List | null>(null);

  const openCheckListPopUp = (
    e: React.MouseEvent<HTMLDivElement>,
    card: Card,
    list: List
  ) => {
    e.stopPropagation();
    setCheckListPopUpOpen(true);
    setActiveCard(card);
    setActiveList(list);
  };

  const closeCheckListPopUp = () => {
    setCheckListPopUpOpen(false);
    setActiveCard(null);
    setActiveList(null);
  };

  return (
    <OpenCheckListPopUpContext.Provider
      value={{
        openCheckListPopUp,
        closeCheckListPopUp,
        isCheckListPopUpOpen,
        activeCard,
        activeList,
      }}
    >
      {children}
    </OpenCheckListPopUpContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useOpenCheckListPopUp = () => {
  const context = useContext(OpenCheckListPopUpContext);
  if (!context) {
    throw new Error(
      "useOpenCheckListPopUp must be used within an OpenCheckListPopUpProvider"
    );
  }
  return context;
};
