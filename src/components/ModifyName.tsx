import { ReactNode, useRef, useState } from "react";
import { Input } from "./ui/input";

interface ModifyNameProps {
  name: string;
  handleInputChange: (value: string) => void;
  classes: string;
  textWidth: number;
  isFocus: boolean;
  children: ReactNode;
}
const ModifyName = ({
  name,
  handleInputChange,
  classes,
  textWidth,
  isFocus,
  children,
}: ModifyNameProps) => {
  const [inputValue, setInputValue] = useState<string>(name);
  const inputRef = useRef<HTMLInputElement | null>(null);
  if (isFocus) {
    inputRef.current?.focus();
  }

  function handleOnBlur() {
    if (inputValue === name) {
      return;
    }
    if (inputValue === "") {
      setInputValue(name);
    } else {
      handleInputChange(inputValue);
    }
  }
  return (
    <div
      className={`flex items-center justify-between gap-2 ${
        isFocus ? "w-fit" : "w-full"
      }`}
    >
      <Input
        ref={inputRef}
        value={inputValue}
        className={`${classes} border-0 font-bold py-0 px-1 truncate`}
        onChange={(e) => setInputValue(e.target.value)}
        onBlur={handleOnBlur}
        style={
          textWidth !== 0
            ? {
                width: `${Math.max(inputValue.length * textWidth, 100)}px`,
                transition: "width 0.2s ease",
              }
            : {}
        }
      />
      {children}
    </div>
  );
};

export default ModifyName;
