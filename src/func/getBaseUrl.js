export const getBaseUrl = () => {
    const urls = {
        BASE_URL: import.meta.env.VITE_BASE_URL,
        API_KEY: import.meta.env.VITE_API_KEY,
    }
    return urls
}