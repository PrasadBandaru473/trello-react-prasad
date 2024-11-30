import axios from "axios";
async function reOpenBoard(url: string, params: object) {
  try {
    const response = await axios.put(url, params);
    if (response.status === 200) {
      return response.data;
    } else {
      return null;
    }
  } catch (err) {
    console.log(err);
    return err;
  }
}

export default reOpenBoard;
