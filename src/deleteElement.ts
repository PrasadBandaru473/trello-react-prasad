import apiClient from "./apiClient";
async function deleteElement(url: string) {
  const response = await apiClient.delete(url);
  return response.status;
}

export default deleteElement;
