import axios from "axios";
async function reOpenBoard(url: string, params: object) {
  try {
    const response = await axios.put(url, params);
    return response.data;
  } catch (err) {
    return err;
  }
}

export default reOpenBoard;
