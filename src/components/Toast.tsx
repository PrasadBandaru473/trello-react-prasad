import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { SerializedError } from "@reduxjs/toolkit";
interface ToastDestructiveProps {
  errorMessage: Error | null | FetchBaseQueryError | SerializedError;
}

export function ToastDestructive({ errorMessage }: ToastDestructiveProps) {
  const { toast } = useToast();
  useEffect(() => {
    if (errorMessage) {
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description:
          errorMessage instanceof Error ? errorMessage.message : "Unkown Error",
      });
    }
  }, [errorMessage, toast]);

  return null;
}
