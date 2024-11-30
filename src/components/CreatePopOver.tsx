import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { useRef, useState } from "react";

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

  function handleClick() {
    if (createInputRef.current) {
      handleCreate(createInputRef.current.value);
      setIsOpen(false);
    }
  }

  return (
    <Popover open={isOpen} onOpenChange={() => isOpen && setIsOpen(!isOpen)}>
      <PopoverTrigger onClick={() => setIsOpen(!isOpen)}>
        {children}
      </PopoverTrigger>
      <PopoverContent className="">
        <Label htmlFor="cardTitle">{label}</Label>
        <Input
          id="cardTitle"
          type="text"
          placeholder={placeholder}
          className="mt-1"
          ref={createInputRef}
          onChange={handleInputChange}
        />
        <Button
          className="mt-5 w-full"
          disabled={createButton}
          onClick={handleClick}
        >
          {buttonText}
        </Button>
      </PopoverContent>
    </Popover>
  );
};

export default CreatePopOver;
