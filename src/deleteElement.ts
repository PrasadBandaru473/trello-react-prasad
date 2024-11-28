import axios from "axios";

async function deleteBoard(url: string) {
  try {
    const response = await axios.delete(url);
    return response.status;
  } catch (err) {
    return err;
  }
}

export default deleteBoard;
