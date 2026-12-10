import { api } from "./api";

export const employeeService = {
  async list(params = {}) {
    const { data } = await api.get("/employees", { params });
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/employees/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post("/employees", payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/employees/${id}`, payload);
    return data;
  },
  async updateStatus(id, isActive) {
    const { data } = await api.patch(`/employees/${id}/status`, { isActive });
    return data;
  },
  async resetPassword(id, password) {
    const { data } = await api.patch(`/employees/${id}/reset-password`, {
      password,
    });
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/employees/${id}`);
    return data;
  },
};
