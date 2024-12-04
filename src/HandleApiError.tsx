const handleApiError = (
  error: unknown,
  setState: React.Dispatch<React.SetStateAction<Error | null>>
) => {
  setState(error instanceof Error ? error : new Error("Unknown Error"));
  console.error("API Error:", error instanceof Error ? error.message : error);
};

export default handleApiError;
