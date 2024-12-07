import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import React, { useReducer, useRef } from "react";
import { customDispatch, disableButtonsReducer } from "@/Interfaces";

interface PopOverProps {
  handleCreate: (value: string) => void;
  createButton: boolean;
  setCreateButton: (disable: boolean) => void;
  label: string;
  placeholder: string;
  buttonText: string;
  children: React.ReactNode;
}

const CreatePopOver = ({
  handleCreate,
  createButton,
  setCreateButton,
  label,
  placeholder,
  buttonText,
  children,
}: PopOverProps) => {
  const createInputRef = useRef<HTMLInputElement | null>(null);

  const [isPopOverOpen, dispatchCreateButton] = useReducer(
    disableButtonsReducer,
    false
  );
  const setIsPopOverOpen = (disableButton: boolean) =>
    customDispatch(disableButton, dispatchCreateButton);

  function handleInputChange() {
    if (createInputRef.current && createInputRef.current.value.length > 3) {
      setCreateButton(false);
    } else {
      setCreateButton(true);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (createInputRef.current) {
      handleCreate(createInputRef.current.value);
      setIsPopOverOpen(false);
    }
  }

  return (
    <Popover
      open={isPopOverOpen}
      onOpenChange={() => isPopOverOpen && setIsPopOverOpen(!isPopOverOpen)}
    >
      <PopoverTrigger
        onClick={() => setIsPopOverOpen(!isPopOverOpen)}
        className="focus-visible:outline-none"
      >
        {children}
      </PopoverTrigger>
      <PopoverContent>
        <form onSubmit={(e: React.FormEvent) => handleSubmit(e)}>
          <Label htmlFor="cardTitle">{label}</Label>
          <Input
            id="cardTitle"
            name="cardTitle"
            type="text"
            placeholder={placeholder}
            className="mt-1 focus-visible:outline-none"
            ref={createInputRef}
            onChange={handleInputChange}
            required
            aria-label="Card Title"
            aria-describedby="cardTitleDescription"
          />

          <Input
            value={buttonText}
            type="submit"
            disabled={createButton}
            className="mt-5 w-full bg-primary text-background cursor-pointer focus:outline-none"
            aria-label="Submit Form"
          />
        </form>
      </PopoverContent>
    </Popover>
  );
};

export default CreatePopOver;
