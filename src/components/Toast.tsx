import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
interface ToastDestructiveProps {
  errorMessage: Error | null;
}

export function ToastDestructive({ errorMessage }: ToastDestructiveProps) {
  const { toast } = useToast();
  useEffect(() => {
    if (errorMessage) {
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: errorMessage.message,
      });
    }
  }, [errorMessage, toast]);

  return null;
}
