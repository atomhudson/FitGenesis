import axios from "axios";

const API_URL = "http://localhost:8080/api/";

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
    const userId = localStorage.getItem("userId");
    if(userId){
        config.headers["X-User-ID"] = userId;
    }
    const token = localStorage.getItem("token");
    if (token && userId) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, error => {
    return Promise.reject(error);
});



export const getActivities = async () => api.get("/activities");
export const addActivity = async (activity) => { return api.post("/activities/create", activity); }
export const getActivityDetails = async (id) => { return api.get(`/recommendations/activity/${id}`);}
