import { api } from "./api";

export const dashboardService = {
  async getAdminDashboard() {
    const { data } = await api.get("/dashboard/admin");
    return data;
  },
  async getEmployeeDashboard() {
    const { data } = await api.get("/dashboard/employee");
    return data;
  },
};
