import axios from "axios"

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api"

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

export const authAPI = {
  login: (email: string, password: string) => apiClient.post("/auth/login", { email, password }),
}

export const usersAPI = {
  getAll: () => apiClient.get("/users"),
  create: (userData: any) => apiClient.post("/users", userData),
  update: (id: string, updates: any) => apiClient.put(`/users/${id}`, updates),
  delete: (id: string) => apiClient.delete(`/users/${id}`),
}

export const tasksAPI = {
  getAll: () => apiClient.get("/tasks"),
  create: (taskData: any) => apiClient.post("/tasks", taskData),
  update: (id: string, updates: any) => apiClient.put(`/tasks/${id}`, updates),
  delete: (id: string) => apiClient.delete(`/tasks/${id}`),
}

export const editorTasksAPI = {
  getAll: () => apiClient.get("/editor-tasks"),
  create: (taskData: any) => apiClient.post("/editor-tasks", taskData),
  update: (id: string, updates: any) => apiClient.put(`/editor-tasks/${id}`, updates),
}

export default apiClient
