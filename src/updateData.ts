import apiClient from "./apiClient";
async function reOpenBoard(url: string, params: object) {
  const response = await apiClient.put(url, params);
  if (response.status === 200) {
    return response.data;
  } else {
    return null;
  }
}

export default reOpenBoard;
