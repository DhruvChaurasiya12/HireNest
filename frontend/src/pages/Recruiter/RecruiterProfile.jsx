import { useEffect, useRef, useState } from "react";
import {
  UserRound,
  Camera,
  Save,
  LoaderCircle,
  AlertCircle,
  BriefcaseBusiness,
} from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import userService from "../../services/userService";
import {
  setCachedProfile,
  updateCachedProfile,
} from "../../utils/profileCache";

const RecruiterProfile = () => {
  const { updateUser } = useAuth();
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    name: "",
    bio: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await userService.getRecruiterProfile();

      if (!response.success || !response.profile) {
        throw new Error(response.message || "Unable to load profile");
      }

      const data = response.profile;
      setCachedProfile(data);

      setProfile(data);
      setForm({
        name: data.name || "",
        bio: data.bio || "",
      });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Failed to load recruiter profile";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }

    try {
      setSaving(true);

      const response = await userService.updateRecruiterProfile({
        name: form.name.trim(),
        bio: form.bio.trim(),
      });

      if (!response.success) {
        throw new Error(response.message || "Profile update failed");
      }

      updateUser?.({ name: form.name.trim() });
      updateCachedProfile({
        name: form.name.trim(),
        bio: form.bio.trim(),
      });
      toast.success("Profile updated successfully");
      await loadProfile();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Failed to update profile",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should not exceed 5 MB");
      e.target.value = "";
      return;
    }

    try {
      setUploading(true);

      const response = await userService.uploadRecruiterProfileImage(file);

      if (!response.success || !response.image) {
        throw new Error(response.message || "Image upload failed");
      }

      setProfile((current) => ({
        ...current,
        profile_image: response.image,
      }));

      toast.success("Profile picture updated");

      updateCachedProfile({
        profile_image: response.image,
      });
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Failed to upload profile picture",
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoaderCircle className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="bg-red-50 text-red-700 rounded-xl p-5 flex items-center gap-3">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button
            onClick={loadProfile}
            className="ml-auto underline font-semibold"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold text-blue-600 mb-2">
            RECRUITER ACCOUNT
          </p>
          <h1 className="text-3xl font-bold text-slate-900">My Profile</h1>
          <p className="text-slate-500 mt-2">
            Manage your personal and professional information.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="h-32 bg-gradient-to-r from-blue-700 to-indigo-500" />

          <div className="px-6 sm:px-8 pb-8">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 mb-8">
              <div className="relative w-24 h-24 rounded-2xl border-4 border-white bg-slate-100 overflow-hidden flex items-center justify-center">
                {profile?.profile_image ? (
                  <img
                    src={profile.profile_image}
                    alt="Recruiter profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UserRound size={38} className="text-slate-400" />
                )}

                {uploading && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <LoaderCircle
                      size={23}
                      className="text-white animate-spin"
                    />
                  </div>
                )}
              </div>

              <div className="flex-1 sm:pb-1">
                <h2 className="text-xl font-bold text-slate-900">
                  {profile?.name || "Recruiter"}
                </h2>
                <p className="text-sm text-slate-500">{profile?.email}</p>
              </div>

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-300 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  <Camera size={17} />
                  {uploading ? "Uploading..." : "Change photo"}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 rounded-xl p-3 mb-7">
              <BriefcaseBusiness size={18} />
              Recruiter account
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Full name
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Email address
                </label>
                <input
                  type="email"
                  value={profile?.email || ""}
                  disabled
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-500 cursor-not-allowed"
                />
                <p className="text-xs text-slate-400 mt-2">
                  Email address cannot be changed here.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Professional bio
                </label>
                <textarea
                  name="bio"
                  value={form.bio}
                  onChange={handleChange}
                  rows={5}
                  maxLength={1000}
                  placeholder="Tell applicants a little about yourself and your recruiting experience..."
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                />
                <p className="text-xs text-slate-400 text-right mt-1">
                  {form.bio.length}/1000
                </p>
              </div>

              <div className="pt-5 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-60 flex items-center gap-2"
                >
                  {saving ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <Save size={18} />
                  )}
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecruiterProfile;
