import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
// import { Button } from "./ui/button";
import React, { useRef, useState } from "react";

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
  const [isOpen, setIsOpen] = useState(false);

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
      setIsOpen(false);
    }
  }

  return (
    <Popover open={isOpen} onOpenChange={() => isOpen && setIsOpen(!isOpen)}>
      <PopoverTrigger
        onClick={() => setIsOpen(!isOpen)}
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
