import axios from "axios"
import { getBaseUrl } from "./getBaseUrl"

export const loginFunc = async (data) => {

    const { BASE_URL, API_KEY } = getBaseUrl()
    try {
        const res = await axios.post(BASE_URL + "login", data, {
            headers: {
                "Content-type": "Application/json",
                "x-api-key": API_KEY
            }
        })
        return await (res).data

    } catch (error) {
        throw new Error(
         error.message
        )
    }
}