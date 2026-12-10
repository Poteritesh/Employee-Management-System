import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import SidebarLayout from "../components/common/SidebarLayout";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { authService } from "../services/authService";
import { getApiErrorMessage } from "../services/api";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  phone: z.string().trim().max(25).optional().default(""),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(128),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const toast = useToast();

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors, isSubmitting: savingProfile },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      phone: user?.phone || "",
    },
  });

  useEffect(() => {
    resetProfile({
      name: user?.name || "",
      phone: user?.phone || "",
    });
  }, [user, resetProfile]);

  const {
    register: registerPw,
    handleSubmit: handlePwSubmit,
    reset: resetPw,
    formState: { errors: pwErrors, isSubmitting: savingPw },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSaveProfile = async (values) => {
    try {
      const res = await authService.updateProfile(values);
      setUser(res.user);
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to update profile"));
    }
  };

  const onChangePassword = async (values) => {
    try {
      await authService.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success("Password changed successfully");
      resetPw();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to change password"));
    }
  };

  return (
    <SidebarLayout title="Profile & Security">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-6">
          <h2 className="text-lg font-semibold text-white">Profile Details</h2>
          <p className="mb-5 text-xs text-zinc-400">
            Update your permitted personal contact information
          </p>

          <div className="mb-5 grid grid-cols-2 gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs">
            <div>
              <p className="text-zinc-500">Email</p>
              <p className="mt-0.5 font-medium text-zinc-200">{user?.email}</p>
            </div>
            <div>
              <p className="text-zinc-500">Role</p>
              <p className="mt-0.5 font-medium capitalize text-zinc-200">
                {user?.role}
              </p>
            </div>
            <div>
              <p className="text-zinc-500">Employee ID</p>
              <p className="mt-0.5 font-mono text-zinc-200">
                {user?.employeeId || "N/A"}
              </p>
            </div>
            <div>
              <p className="text-zinc-500">Department</p>
              <p className="mt-0.5 font-medium text-zinc-200">
                {user?.department || "N/A"}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleProfileSubmit(onSaveProfile)}
            noValidate
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1.5 block text-sm font-medium text-zinc-300"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                {...registerProfile("name")}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
              {profileErrors.name && (
                <p className="mt-1 text-xs text-red-400">
                  {profileErrors.name.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-phone"
                className="mb-1.5 block text-sm font-medium text-zinc-300"
              >
                Phone Number
              </label>
              <input
                id="profile-phone"
                type="text"
                placeholder="+91 9876543210"
                {...registerProfile("phone")}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
              {profileErrors.phone && (
                <p className="mt-1 text-xs text-red-400">
                  {profileErrors.phone.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {savingProfile ? "Saving..." : "Update Profile"}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-6">
          <h2 className="text-lg font-semibold text-white">Change Password</h2>
          <p className="mb-5 text-xs text-zinc-400">
            Use a strong password with at least 8 characters
          </p>

          <form
            onSubmit={handlePwSubmit(onChangePassword)}
            noValidate
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="current-password"
                className="mb-1.5 block text-sm font-medium text-zinc-300"
              >
                Current Password
              </label>
              <input
                id="current-password"
                type="password"
                {...registerPw("currentPassword")}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
              {pwErrors.currentPassword && (
                <p className="mt-1 text-xs text-red-400">
                  {pwErrors.currentPassword.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-password"
                className="mb-1.5 block text-sm font-medium text-zinc-300"
              >
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                {...registerPw("newPassword")}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
              {pwErrors.newPassword && (
                <p className="mt-1 text-xs text-red-400">
                  {pwErrors.newPassword.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="mb-1.5 block text-sm font-medium text-zinc-300"
              >
                Confirm New Password
              </label>
              <input
                id="confirm-password"
                type="password"
                {...registerPw("confirmPassword")}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
              {pwErrors.confirmPassword && (
                <p className="mt-1 text-xs text-red-400">
                  {pwErrors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={savingPw}
              className="rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
            >
              {savingPw ? "Updating..." : "Change Password"}
            </button>
          </form>
        </section>
      </div>
    </SidebarLayout>
  );
}
