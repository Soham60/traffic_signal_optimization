import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api/traffic";

export const getAllTrafficData = async () => {
  const response = await axios.get(`${API_BASE_URL}/all`);
  return response.data;
};

export const getCurrentSignal = async () => {
  const response = await axios.get(`${API_BASE_URL}/current-signal`);
  return response.data;
};

export const getGreenTime = async (lane) => {
  const response = await axios.get(`${API_BASE_URL}/green-time/${lane}`);
  return response.data;
};
