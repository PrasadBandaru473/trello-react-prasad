import axios from "axios";

const API_KEY = import.meta.env.VITE_TRELLO_API_KEY;
const TOKEN = import.meta.env.VITE_TRELLO_TOKEN;
const apiClient = axios.create({
  baseURL: "https://api.trello.com/1/",
  params: {
    key: API_KEY,
    token: TOKEN,
  },
});

export default apiClient;
