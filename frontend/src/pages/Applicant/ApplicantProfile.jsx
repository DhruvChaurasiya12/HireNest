import { useEffect, useRef, useState } from "react";
import {
  UserRound,
  Camera,
  Save,
  Pencil,
  X,
  Plus,
  Trash2,
  FileText,
  Upload,
  Download,
  Sparkles,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Crown,
  CreditCard,
  CalendarClock,
} from "lucide-react";

import { FaLinkedin } from "react-icons/fa";

import { useAuth } from "../../context/AuthContext";
import userService from "../../services/userService";
import paymentService from "../../services/paymentService";
import {
  setCachedProfile,
  updateCachedProfile,
} from "../../utils/profileCache";

const formatLabel = (value) =>
  value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

const formatValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "Not specified";
  }

  if (Array.isArray(value)) {
    return value.map(formatValue).join(", ");
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .map(([key, val]) => `${formatLabel(key)}: ${formatValue(val)}`)
      .join(" • ");
  }

  return String(value);
};

const StructuredSection = ({ title, items, icon: Icon }) => {
  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <div className="mt-7">
      <div className="mb-4 flex items-center gap-2">
        {Icon && <Icon size={18} className="text-indigo-600" />}
        <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
          {title}
        </h3>
      </div>

      <div className="grid gap-4">
        {items.map((item, index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-5"
          >
            {typeof item === "string" ? (
              <p className="text-sm leading-6 text-slate-700">{item}</p>
            ) : (
              <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {Object.entries(item).map(([key, value]) => (
                  <div key={key} className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {formatLabel(key)}
                    </p>

                    <p className="mt-1 break-words text-sm font-medium leading-6 text-slate-700">
                      {formatValue(value)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const ApplicantProfile = () => {
  const { updateUser } = useAuth();

  const imageInputRef = useRef(null);
  const resumeInputRef = useRef(null);

  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [addingSkill, setAddingSkill] = useState(false);
  const [autofilling, setAutofilling] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const [subscription, setSubscription] = useState({
    is_pro: false,
    status: "not_subscribed",
  });

  const [subscriptionLoading, setSubscriptionLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);

  const [form, setForm] = useState({
    name: "",
    bio: "",
    linkedin_url: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [aiResult, setAiResult] = useState(null);

  const showError = (message) => {
    setError(message);
    setSuccess("");
  };

  const showSuccess = (message) => {
    setSuccess(message);
    setError("");
  };

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const [profileResponse, skillsResponse] = await Promise.all([
        userService.getApplicantProfile(),
        userService.getSkills(),
      ]);

      const currentProfile = profileResponse.profile;
      setCachedProfile(currentProfile);

      setProfile(currentProfile);
      setSkills(skillsResponse.skills || []);

      setForm({
        name: currentProfile.name || "",
        bio: currentProfile.bio || "",
        linkedin_url: currentProfile.linkedin_url || "",
      });
    } catch (err) {
      showError(err.response?.data?.message || "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  };

  const loadSubscription = async () => {
    try {
      setSubscriptionLoading(true);

      const response = await paymentService.getMySubscription();

      setSubscription(
        response.data || {
          is_pro: false,
          status: "not_subscribed",
        },
      );
    } catch (err) {
      console.error("Subscription fetch error:", err);
    } finally {
      setSubscriptionLoading(false);
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement("script");

      script.src = "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  const handleBuyPro = async () => {
    try {
      setPurchasing(true);
      setError("");
      setSuccess("");

      // 1. Load Razorpay Checkout
      const isLoaded = await loadRazorpayScript();

      if (!isLoaded) {
        throw new Error("Unable to load Razorpay. Please try again.");
      }

      // 2. Create payment order through backend
      const orderResponse = await paymentService.createOrder();

      if (!orderResponse.success) {
        throw new Error(orderResponse.message || "Unable to create order");
      }

      const order = orderResponse.data;

      // 3. Configure Razorpay Checkout
      const options = {
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: "HireNest",
        description: `Pro Membership - ${order.duration_days} Days`,
        order_id: order.order_id,

        prefill: {
          name: profile.name,
          email: profile.email,
        },

        theme: {
          color: "#4F46E5",
        },

        // 4. Verify payment on backend after successful checkout
        handler: async (paymentResponse) => {
          try {
            const verificationResponse = await paymentService.verifyPayment({
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            });

            if (!verificationResponse.success) {
              throw new Error(
                verificationResponse.message || "Payment verification failed",
              );
            }

            await loadSubscription();

            showSuccess(
              "Congratulations! Your HireNest Pro membership is active.",
            );
          } catch (err) {
            showError(
              err.response?.data?.message ||
                err.message ||
                "Payment verification failed.",
            );
          } finally {
            setPurchasing(false);
          }
        },

        modal: {
          ondismiss: () => {
            setPurchasing(false);
          },
        },
      };

      // 5. Open Razorpay Checkout
      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        showError(
          response.error?.description || "Payment failed. Please try again.",
        );

        setPurchasing(false);
      });

      razorpay.open();
    } catch (err) {
      showError(
        err.response?.data?.message ||
          err.message ||
          "Unable to initiate payment.",
      );

      setPurchasing(false);
    }
  };

  useEffect(() => {
    loadProfile();
    loadSubscription();
  }, []);

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      showError("Name cannot be empty.");
      return;
    }

    try {
      setSaving(true);

      const response = await userService.updateApplicantProfile({
        name: form.name.trim(),
        bio: form.bio,
        linkedin_url: form.linkedin_url,
      });

      setProfile((prev) => ({
        ...prev,
        name: form.name.trim(),
        bio: form.bio,
        linkedin_url: form.linkedin_url,
      }));

      updateCachedProfile({
        name: form.name.trim(),
        bio: form.bio,
        linkedin_url: form.linkedin_url,
      });

      updateUser?.({ name: form.name.trim() });

      setEditing(false);
      showSuccess(response.message || "Profile updated successfully.");
    } catch (err) {
      showError(
        err.response?.data?.message || "Unable to update your profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showError("Please select a valid image.");
      e.target.value = "";
      return;
    }

    try {
      setUploadingImage(true);

      const response = await userService.uploadProfileImage(file);

      setProfile((prev) => ({
        ...prev,
        profile_image: response.image,
      }));

      showSuccess("Profile picture updated successfully.");

      updateCachedProfile({
        profile_image: response.image,
      });
    } catch (err) {
      showError(
        err.response?.data?.message || "Unable to upload profile picture.",
      );
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();

    if (!skillInput.trim()) return;

    try {
      setAddingSkill(true);

      const response = await userService.addSkill(skillInput.trim());

      setSkills((prev) => [response.skill, ...prev]);
      setSkillInput("");

      showSuccess("Skill added successfully.");
    } catch (err) {
      showError(err.response?.data?.message || "Unable to add skill.");
    } finally {
      setAddingSkill(false);
    }
  };

  const handleDeleteSkill = async (skillId) => {
    try {
      await userService.deleteSkill(skillId);

      setSkills((prev) => prev.filter((skill) => skill.id !== skillId));

      showSuccess("Skill removed successfully.");
    } catch (err) {
      showError(err.response?.data?.message || "Unable to delete skill.");
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      showError("Please upload a PDF resume.");
      e.target.value = "";
      return;
    }

    try {
      setUploadingResume(true);

      const response = await userService.uploadResume(file);

      setProfile((prev) => ({
        ...prev,
        has_resume: true,
        resume_name: response.resume?.name,
      }));

      if (response.parsing?.success) {
        showSuccess(
          "Resume uploaded and parsed successfully. You can now autofill your profile.",
        );
      } else {
        showSuccess(
          response.message || "Resume uploaded. AI parsing was unsuccessful.",
        );
      }
    } catch (err) {
      showError(err.response?.data?.message || "Unable to upload resume.");
    } finally {
      setUploadingResume(false);
      e.target.value = "";
    }
  };

  const handleDeleteResume = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your uploaded resume?",
    );

    if (!confirmed) return;

    try {
      await userService.deleteResume();

      setProfile((prev) => ({
        ...prev,
        has_resume: false,
        resume_name: null,
      }));

      setAiResult(null);
      showSuccess("Resume deleted successfully.");
    } catch (err) {
      showError(err.response?.data?.message || "Unable to delete resume.");
    }
  };

  const handleParseResume = async () => {
    try {
      setParsing(true);

      const response = await userService.parseResume();

      setAiResult(response.data || null);
      showSuccess("Resume parsed successfully.");
    } catch (err) {
      showError(err.response?.data?.message || "Unable to parse your resume.");
    } finally {
      setParsing(false);
    }
  };

  const handleAutoFill = async () => {
    const confirmed = window.confirm(
      "AI will update your name, bio, LinkedIn URL and add extracted skills from your resume. Continue?",
    );

    if (!confirmed) return;

    try {
      setAutofilling(true);

      const response = await userService.autoFillProfile();
      const data = response.data;

      setForm((prev) => ({
        ...prev,
        name: data.name || prev.name,
        bio: data.bio || prev.bio,
        linkedin_url: data.linkedin_url || prev.linkedin_url,
      }));

      setProfile((prev) => ({
        ...prev,
        name: data.name || prev.name,
        bio: data.bio || prev.bio,
        linkedin_url: data.linkedin_url || prev.linkedin_url,
      }));

      updateUser?.({ name: data.name || profile?.name });

      await loadProfile();

      setAiResult(data);
      showSuccess(
        response.message || "Your profile has been autofilled successfully.",
      );
    } catch (err) {
      showError(
        err.response?.data?.message || "Unable to autofill your profile.",
      );
    } finally {
      setAutofilling(false);
    }
  };

  const handleViewResume = async () => {
    const newWindow = window.open("", "_blank");

    try {
      const blob = await userService.getOwnResume();

      const url = URL.createObjectURL(blob);

      if (newWindow) {
        newWindow.location.href = url;
      } else {
        window.location.href = url;
      }

      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      newWindow?.close();
      showError("Unable to open resume.");
    }
  };

  const handleDownloadResume = async () => {
    try {
      const blob = await userService.getOwnResume(true);

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = profile.resume_name || "resume.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (err) {
      showError("Unable to download resume.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <LoaderCircle size={34} className="animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <AlertCircle className="mx-auto text-red-500" size={36} />
        <h2 className="mt-4 text-xl font-bold text-slate-900">
          Unable to load profile
        </h2>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <button
          onClick={loadProfile}
          className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F9FF] px-4 py-9 sm:px-7 lg:px-10">
      <div className="mx-auto max-w-5xl">
        {/* Page heading */}
        <div className="mb-8">
          <p className="text-sm font-semibold text-indigo-600">
            APPLICANT DASHBOARD
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your personal details, skills and resume.
          </p>
        </div>

        {/* Notifications */}
        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            {success}
          </div>
        )}

        {/* Profile header */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="relative">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-indigo-50 bg-indigo-100 text-3xl font-bold text-indigo-700">
                {profile.profile_image ? (
                  <img
                    src={profile.profile_image}
                    alt={profile.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  profile.name?.charAt(0)?.toUpperCase() || (
                    <UserRound size={35} />
                  )
                )}
              </div>

              <button
                type="button"
                disabled={uploadingImage}
                onClick={() => imageInputRef.current?.click()}
                className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white shadow transition hover:bg-indigo-700 disabled:opacity-60"
                title="Change profile picture"
              >
                {uploadingImage ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Camera size={16} />
                )}
              </button>

              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold text-slate-900">
                {profile.name}
              </h2>

              <p className="mt-1 text-sm text-slate-500">{profile.email}</p>

              <span className="mt-3 inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700">
                {profile.role}
              </span>
            </div>

            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            )}
          </div>
        </section>

        {/* HireNest Pro Membership */}
        <section className="mt-6 overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white sm:p-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Crown size={22} />

                  <span className="text-sm font-bold uppercase tracking-wider">
                    HireNest Pro
                  </span>
                </div>

                <h2 className="text-2xl font-extrabold">
                  Stand Out From Other Applicants
                </h2>

                <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">
                  Get priority visibility in recruiter application lists and
                  make your profile stand out.
                </p>
              </div>

              {subscription.is_pro && (
                <span className="w-fit rounded-full bg-white px-4 py-2 text-sm font-bold text-indigo-700">
                  <Crown size={15} className="mr-1 inline" />
                  PRO ACTIVE
                </span>
              )}
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {subscriptionLoading ? (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <LoaderCircle size={18} className="animate-spin" />
                Checking membership...
              </div>
            ) : subscription.is_pro ? (
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2 font-semibold text-green-700">
                    <CheckCircle2 size={19} />
                    Your Pro membership is active
                  </div>

                  <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                    <CalendarClock size={17} />
                    Expires on{" "}
                    {subscription.expires_at
                      ? new Date(subscription.expires_at).toLocaleDateString(
                          "en-IN",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          },
                        )
                      : "Not available"}
                  </p>
                </div>

                <span className="rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                  Membership Active
                </span>
              </div>
            ) : (
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Upgrade your applicant account
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Get priority placement in recruiter application lists.
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    Secure payment powered by Razorpay.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleBuyPro}
                  disabled={purchasing}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {purchasing ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <CreditCard size={18} />
                  )}

                  {purchasing ? "Processing..." : "Upgrade to Pro"}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Personal information */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Personal Information
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your basic information and professional introduction.
              </p>
            </div>

            <UserRound className="text-indigo-500" size={22} />
          </div>

          <form onSubmit={handleSaveProfile}>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleFormChange}
                  disabled={!editing}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:text-slate-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  value={profile.email || ""}
                  disabled
                  className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  LinkedIn Profile
                </label>

                <div className="relative">
                  <FaLinkedin
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    name="linkedin_url"
                    type="url"
                    value={form.linkedin_url}
                    onChange={handleFormChange}
                    disabled={!editing}
                    placeholder="https://linkedin.com/in/your-profile"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:text-slate-500"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Professional Bio
                </label>

                <textarea
                  name="bio"
                  rows={5}
                  value={form.bio}
                  onChange={handleFormChange}
                  disabled={!editing}
                  placeholder="Write a short introduction about yourself, your experience and career goals..."
                  className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-7 text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:text-slate-500"
                />
              </div>
            </div>

            {editing && (
              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      name: profile.name || "",
                      bio: profile.bio || "",
                      linkedin_url: profile.linkedin_url || "",
                    });
                    setEditing(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </form>
        </section>

        {/* Skills */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">Skills</h2>
            <p className="mt-1 text-sm text-slate-500">
              Add the technical and professional skills you possess.
            </p>
          </div>

          <form
            onSubmit={handleAddSkill}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              placeholder="e.g. React, Node.js, Python"
              maxLength={100}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

            <button
              type="submit"
              disabled={addingSkill || !skillInput.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {addingSkill ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Plus size={17} />
              )}
              Add Skill
            </button>
          </form>

          <div className="mt-6 flex flex-wrap gap-2">
            {skills.length > 0 ? (
              skills.map((skill) => (
                <div
                  key={skill.id}
                  className="inline-flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700"
                >
                  {skill.skill_name}

                  <button
                    type="button"
                    onClick={() => handleDeleteSkill(skill.id)}
                    className="rounded p-0.5 text-indigo-400 transition hover:bg-red-100 hover:text-red-600"
                    title={`Remove ${skill.skill_name}`}
                  >
                    <X size={15} />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-400">No skills added yet.</p>
            )}
          </div>
        </section>

        {/* Resume */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">Resume</h2>
            <p className="mt-1 text-sm text-slate-500">
              Upload your latest resume in PDF format.
            </p>
          </div>

          <input
            ref={resumeInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={handleResumeUpload}
          />

          {profile.has_resume ? (
            <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <FileText size={24} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {profile.resume_name || "Uploaded Resume"}
                  </p>
                  <p className="mt-1 text-xs text-green-600">Resume uploaded</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleViewResume}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <FileText size={15} />
                  View
                </button>

                <button
                  type="button"
                  onClick={handleDownloadResume}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Download size={15} />
                  Download
                </button>

                <button
                  onClick={() => resumeInputRef.current?.click()}
                  disabled={uploadingResume}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  <RefreshCw size={15} />
                  Replace
                </button>

                <button
                  onClick={handleDeleteResume}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => resumeInputRef.current?.click()}
              disabled={uploadingResume}
              className="flex w-full flex-col items-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center transition hover:border-indigo-400 hover:bg-indigo-50/50 disabled:opacity-60"
            >
              {uploadingResume ? (
                <LoaderCircle
                  size={30}
                  className="animate-spin text-indigo-600"
                />
              ) : (
                <Upload size={30} className="text-indigo-600" />
              )}

              <p className="mt-4 text-sm font-semibold text-slate-800">
                {uploadingResume
                  ? "Uploading resume..."
                  : "Click to upload your resume"}
              </p>

              <p className="mt-2 text-xs text-slate-500">PDF format</p>
            </button>
          )}

          {uploadingResume && (
            <p className="mt-3 text-xs text-indigo-600">
              Uploading and processing your resume. This may take a moment.
            </p>
          )}

          {profile.has_resume && (
            <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/60 p-5">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-white p-2 text-indigo-600">
                  <Sparkles size={20} />
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">
                    AI Profile Assistant
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    Extract your name, professional summary, LinkedIn URL and
                    skills from your uploaded resume.
                  </p>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      onClick={handleAutoFill}
                      disabled={autofilling}
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {autofilling ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Sparkles size={16} />
                      )}
                      {autofilling ? "Generating..." : "Autofill Profile"}
                    </button>

                    <button
                      onClick={handleParseResume}
                      disabled={parsing}
                      className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-60"
                    >
                      {parsing ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <FileText size={16} />
                      )}
                      {parsing ? "Parsing..." : "Preview Extraction"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* AI extraction preview */}
        {aiResult && (
          <section className="mt-6 rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Sparkles size={20} className="text-indigo-600" />
              Resume Extraction
            </h2>

            {/* Summary */}
            {aiResult.summary && (
              <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/50 p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-indigo-600">
                  Professional Summary
                </p>

                <p className="mt-2 text-sm leading-7 text-slate-700">
                  {aiResult.summary}
                </p>
              </div>
            )}

            {/* Skills */}
            {aiResult.skills?.length > 0 && (
              <div className="mt-7">
                <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                  Extracted Skills
                </h3>

                <div className="mt-3 flex flex-wrap gap-2">
                  {aiResult.skills.map((skill, index) => (
                    <span
                      key={`${skill}-${index}`}
                      className="rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            <StructuredSection title="Education" items={aiResult.education} />

            {/* Experience */}
            <StructuredSection
              title="Work Experience"
              items={aiResult.experience}
            />

            {/* Projects */}
            <StructuredSection title="Projects" items={aiResult.projects} />

            {/* Certifications */}
            <StructuredSection
              title="Certifications"
              items={aiResult.certifications}
            />

            {/* Additional Information */}
            <StructuredSection
              title="Additional Information"
              items={aiResult.additional_information}
            />
          </section>
        )}
      </div>
    </main>
  );
};

export default ApplicantProfile;
