
import axios from "axios";
import { getBaseUrl } from "./getBaseUrl";

export const registerFunc = async (data) => {
  const { BASE_URL, API_KEY } = getBaseUrl();

  try {
    const res = await axios.post(
      `${BASE_URL}register`,
      data,
      {
        headers: {
          "Content-Type": "application/json",
          "x-api-key": API_KEY
        }
      }
    );

    return res.data;

  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
      error.message ||
      "Registration failed"
    );
  }
};
