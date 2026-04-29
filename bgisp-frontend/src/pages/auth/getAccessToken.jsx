// getAccessToken.jsx
import { API_BASE } from "./config";

export const getAccessToken = async (username, password) => {
  const response = await fetch(API_BASE + "/api/login/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });

  const data = await response.json();
  localStorage.setItem("accessToken", data.access);
  return data.access;
};

export const getStoredAccessToken = () => {
  return localStorage.getItem("accessToken");
};
