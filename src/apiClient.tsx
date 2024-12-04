import axios from "axios";

const API_KEY = "YOUR_TRELLO_API_KEY";
// eslint-disable-next-line react-refresh/only-export-components
const TOKEN =
  "YOUR_TRELLO_TOKEN";
const apiClient = axios.create({
  baseURL: "https://api.trello.com/1/",
  params: {
    key: API_KEY,
    token: TOKEN,
  },
});

export default apiClient;
