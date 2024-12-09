import axios from "axios";

export const API_KEY = "YOUR_TRELLO_API_KEY";
export const TOKEN =
  "YOUR_TRELLO_TOKEN";
const apiClient = axios.create({
  baseURL: "https://api.trello.com/1/",
  params: {
    key: API_KEY,
    token: TOKEN,
  },
});

export default apiClient;
