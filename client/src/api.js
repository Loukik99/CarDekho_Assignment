import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Normalize errors here so every component's .catch(err => err.message) just works,
// whether the failure is a backend error response, a network drop, or a timeout.
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Backend responded with an error status; surface its message.
      const message = error.response.data?.error || "Request failed";
      return Promise.reject(new Error(message));
    }
    if (error.request) {
      // Request went out, no response came back (server down, network drop, timeout).
      return Promise.reject(new Error("Could not reach the server. Check your connection or try again."));
    }
    return Promise.reject(new Error(error.message || "Unexpected error"));
  }
);

export async function fetchCars(params = {}) {
  const { data } = await client.get("/cars", { params });
  return data; // { count, cars }
}

export async function postRecommend(requirements) {
  const { data } = await client.post("/recommend", requirements);
  return data; // { count, recommendations, message? }
}

export async function postCompare(carIds, mustHaves) {
  const { data } = await client.post("/compare", { carIds, mustHaves });
  return data; // { count, comparison, winner, warnings? }
}
