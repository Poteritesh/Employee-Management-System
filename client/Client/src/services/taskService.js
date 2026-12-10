import { api } from "./api";

export const taskService = {
  async list(params = {}) {
    const { data } = await api.get("/tasks", { params });
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/tasks/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post("/tasks", payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/tasks/${id}`, payload);
    return data;
  },
  async updateStatus(id, payload) {
    const { data } = await api.patch(`/tasks/${id}/status`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/tasks/${id}`);
    return data;
  },
};
