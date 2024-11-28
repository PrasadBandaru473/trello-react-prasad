import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { useRef } from "react";

interface PopOverProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  handleCreate: (value: string) => void;
  createButton: boolean;
  setCreateButton: (disable: boolean) => void;
  children: React.ReactNode;
}

const CreatePopOver = ({
  isOpen,
  setIsOpen,
  handleCreate,
  createButton,
  setCreateButton,
  children,
}: PopOverProps) => {
  const createInputRef = useRef<HTMLInputElement | null>(null);

  function handleInputChange() {
    if (createInputRef.current && createInputRef.current.value.length > 3) {
      setCreateButton(false);
    } else {
      setCreateButton(true);
    }
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger>
        {children}
      </PopoverTrigger>
      <PopoverContent>
        <Label htmlFor="cardTitle">Card name</Label>
        <Input
          id="cardTitle"
          type="text"
          placeholder="Enter card name"
          className="mt-1"
          ref={createInputRef}
          onChange={handleInputChange}
        />
        <Button
          className="mt-5 w-full"
          disabled={createButton}
          onClick={() =>
            createInputRef.current && handleCreate(createInputRef.current.value)
          }
        >
          Create new card
        </Button>
      </PopoverContent>
    </Popover>
  );
};

export default CreatePopOver;
