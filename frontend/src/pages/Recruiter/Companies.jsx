import { useEffect, useRef, useState } from "react";
import {
  Plus,
  Building2,
  Globe,
  Pencil,
  Trash2,
  Camera,
  X,
  LoaderCircle,
  AlertCircle,
  ImagePlus,
  ExternalLink,
} from "lucide-react";
import { toast } from "react-toastify";
import companyService from "../../services/companyService";

const EMPTY_FORM = {
  name: "",
  description: "",
  website: "",
};

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [uploadingId, setUploadingId] = useState(null);

  const fileInputRef = useRef(null);
  const selectedCompanyRef = useRef(null);

  const loadCompanies = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await companyService.getCompanies();

      if (!response.success) {
        throw new Error(response.message || "Unable to load companies");
      }

      setCompanies(response.companies || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load companies",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const openAddModal = () => {
    setEditingCompany(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEditModal = (company) => {
    setEditingCompany(company);
    setForm({
      name: company.name || "",
      description: company.description || "",
      website: company.website || "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingCompany(null);
    setForm(EMPTY_FORM);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Company name is required");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        website: form.website.trim(),
      };

      const response = editingCompany
        ? await companyService.updateCompany(editingCompany.id, payload)
        : await companyService.addCompany(payload);

      if (!response.success) {
        throw new Error(response.message || "Unable to save company");
      }

      toast.success(
        editingCompany
          ? "Company updated successfully"
          : "Company added successfully",
      );

      closeModal();
      await loadCompanies();
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Failed to save company",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (company) => {
    const confirmed = window.confirm(
      `Delete "${company.name}"? This will also delete all jobs associated with this company. This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(company.id);

      const response = await companyService.deleteCompany(company.id);

      if (!response.success) {
        throw new Error(response.message || "Unable to delete company");
      }

      setCompanies((current) =>
        current.filter((item) => item.id !== company.id),
      );

      toast.success("Company and its jobs deleted successfully");
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Failed to delete company",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const openLogoPicker = (companyId) => {
    selectedCompanyRef.current = companyId;
    fileInputRef.current?.click();
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    const companyId = selectedCompanyRef.current;

    if (!file || !companyId) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Logo size should not exceed 5 MB");
      e.target.value = "";
      return;
    }

    try {
      setUploadingId(companyId);

      const response = await companyService.uploadLogo(companyId, file);

      if (!response.success || !response.company) {
        throw new Error(response.message || "Logo upload failed");
      }

      setCompanies((current) =>
        current.map((company) =>
          company.id === companyId
            ? { ...company, ...response.company }
            : company,
        ),
      );

      toast.success("Company logo uploaded successfully");
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Failed to upload logo",
      );
    } finally {
      setUploadingId(null);
      selectedCompanyRef.current = null;
      e.target.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-8">
          <div>
            <p className="text-sm font-semibold text-blue-600 mb-2">
              RECRUITER WORKSPACE
            </p>

            <h1 className="text-3xl font-bold text-slate-900">My Companies</h1>

            <p className="text-slate-500 mt-2">
              Manage your organizations and their information.
            </p>
          </div>

          <button
            onClick={openAddModal}
            disabled={companies.length >= 3 || loading}
            className="px-5 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Plus size={19} />
            Add Company
          </button>
        </div>

        {/* Company limit */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-7">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-900">Company limit</h3>
              <p className="text-sm text-slate-500 mt-1">
                You can manage up to 3 companies.
              </p>
            </div>

            <span className="text-sm font-semibold text-blue-700 bg-blue-50 px-4 py-2 rounded-lg">
              {companies.length} / 3 companies
            </span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-2 mt-4">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{
                width: `${(companies.length / 3) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Hidden logo input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleLogoUpload}
          className="hidden"
        />

        {/* Loading */}
        {loading && (
          <div className="py-24 flex justify-center">
            <LoaderCircle size={34} className="animate-spin text-blue-600" />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-5 rounded-xl flex items-center gap-3">
            <AlertCircle size={20} />
            <span>{error}</span>
            <button
              onClick={loadCompanies}
              className="ml-auto underline font-semibold"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && companies.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
              <Building2 size={30} />
            </div>

            <h2 className="text-xl font-semibold text-slate-900">
              No companies added yet
            </h2>

            <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
              Add your first company to start posting jobs and managing
              applicants.
            </p>

            <button
              onClick={openAddModal}
              className="mt-6 px-5 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 inline-flex items-center gap-2"
            >
              <Plus size={18} />
              Add your first company
            </button>
          </div>
        )}

        {/* Company cards */}
        {!loading && !error && companies.length > 0 && (
          <div className="grid md:grid-cols-2 gap-6">
            {companies.map((company) => (
              <div
                key={company.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="h-2 bg-blue-600" />

                <div className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="relative w-16 h-16 shrink-0 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden">
                      {company.logo ? (
                        <img
                          src={company.logo}
                          alt={`${company.name} logo`}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Building2 size={28} className="text-slate-400" />
                      )}

                      {uploadingId === company.id && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <LoaderCircle
                            size={22}
                            className="animate-spin text-white"
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h2 className="text-lg font-bold text-slate-900 truncate">
                        {company.name}
                      </h2>

                      <p className="text-xs text-slate-400 mt-1">
                        Added{" "}
                        {company.created_at
                          ? new Date(company.created_at).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )
                          : ""}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed mt-5 min-h-10">
                    {company.description || "No company description added."}
                  </p>

                  {company.website && (
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium break-all"
                    >
                      <Globe size={16} className="shrink-0" />
                      {company.website}
                      <ExternalLink size={13} className="shrink-0" />
                    </a>
                  )}

                  <div className="border-t border-slate-100 mt-6 pt-5 flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => openLogoPicker(company.id)}
                      disabled={uploadingId === company.id}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
                    >
                      <ImagePlus size={16} />
                      {company.logo ? "Change logo" : "Add logo"}
                    </button>

                    <button
                      onClick={() => openEditModal(company)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(company)}
                      disabled={deletingId === company.id}
                      className="ml-auto flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 text-sm font-medium hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingId === company.id ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingCompany ? "Edit Company" : "Add Company"}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Enter your organization's details.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Company name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  maxLength={150}
                  placeholder="e.g. Acme Technologies"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Company description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe your company..."
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Website
                </label>
                <input
                  type="url"
                  name="website"
                  value={form.website}
                  onChange={handleChange}
                  placeholder="https://example.com"
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="px-5 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60 flex items-center gap-2"
                >
                  {saving && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}
                  {saving
                    ? "Saving..."
                    : editingCompany
                      ? "Save changes"
                      : "Create company"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Companies;
