import { api } from "./api";

export const authService = {
  async login(payload) {
    const { data } = await api.post("/auth/login", payload);
    return data;
  },
  async logout() {
    const { data } = await api.post("/auth/logout");
    return data;
  },
  async getMe() {
    const { data } = await api.get("/auth/me");
    return data;
  },
  async changePassword(payload) {
    const { data } = await api.post("/auth/change-password", payload);
    return data;
  },
  async updateProfile(payload) {
    const { data } = await api.patch("/auth/profile", payload);
    return data;
  },
};
