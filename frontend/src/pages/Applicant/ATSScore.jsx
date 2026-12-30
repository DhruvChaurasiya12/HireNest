import { useEffect, useState } from "react";
import {
  Sparkles,
  FileText,
  Target,
  CheckCircle2,
  XCircle,
  Lightbulb,
  AlertCircle,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";
import { toast } from "react-toastify";
import jobService from "../../services/jobService";

const ScoreCircle = ({ score }) => {
  const value = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative w-36 h-36 mx-auto">
      <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90">
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="10"
        />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="#2563eb"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold text-slate-900">{value}</span>
        <span className="text-xs text-slate-500">out of 100</span>
      </div>
    </div>
  );
};

const ResultList = ({ title, items, icon: Icon, color, emptyText }) => (
  <div className="bg-white border border-slate-200 rounded-2xl p-5">
    <div className="flex items-center gap-2 mb-4">
      <Icon className={color} size={19} />
      <h3 className="font-semibold text-slate-900">{title}</h3>
      <span className="ml-auto text-xs text-slate-500">
        {items?.length || 0}
      </span>
    </div>

    {items?.length ? (
      <ul className="space-y-3">
        {items.map((item, index) => (
          <li key={index} className="flex gap-2 text-sm text-slate-600">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-current shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-sm text-slate-400">{emptyText}</p>
    )}
  </div>
);

const ATSScore = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState("");
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const loadJobs = async () => {
    try {
      setLoadingJobs(true);
      const response = await jobService.getJobs({ page: 1, limit: 50 });

      if (!response.success) {
        throw new Error(response.message || "Unable to load jobs");
      }

      setJobs(response.jobs || []);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to load jobs",
      );
    } finally {
      setLoadingJobs(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleAnalyze = async () => {
    if (!selectedJob) {
      toast.error("Please select a job first");
      return;
    }

    try {
      setAnalyzing(true);
      setError("");
      setResult(null);

      const response = await jobService.analyzeJobMatch(selectedJob);

      if (!response.success || !response.analysis) {
        throw new Error(response.message || "Analysis could not be completed");
      }

      setResult(response);
      toast.success("Resume analysis completed");
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Failed to analyze your resume";

      setError(message);
      toast.error(message);
    } finally {
      setAnalyzing(false);
    }
  };

  const analysis = result?.analysis;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold text-blue-600 mb-2">
            AI-POWERED RESUME ANALYSIS
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            ATS Resume Score
          </h1>
          <p className="text-slate-500 mt-2 max-w-2xl">
            Find out how well your resume matches a job and discover
            opportunities to improve it.
          </p>
        </div>

        {/* Job selection */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600">
              <FileText size={21} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">
                Select a job to analyze
              </h2>
              <p className="text-sm text-slate-500">
                Your saved profile resume will be compared with this job.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={selectedJob}
              onChange={(e) => {
                setSelectedJob(e.target.value);
                setResult(null);
                setError("");
              }}
              disabled={loadingJobs || analyzing}
              className="flex-1 px-4 py-3 border border-slate-300 rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">
                {loadingJobs ? "Loading jobs..." : "Choose a job"}
              </option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} {job.company_name ? `— ${job.company_name}` : ""}
                </option>
              ))}
            </select>

            <button
              onClick={handleAnalyze}
              disabled={!selectedJob || analyzing || loadingJobs}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {analyzing ? (
                <LoaderCircle size={19} className="animate-spin" />
              ) : (
                <Sparkles size={19} />
              )}
              {analyzing ? "Analyzing..." : "Analyze Resume"}
            </button>
          </div>

          {!loadingJobs && jobs.length === 0 && (
            <p className="text-sm text-amber-700 mt-4">
              No active jobs are currently available.
            </p>
          )}

          {loadingJobs && (
            <p className="text-sm text-slate-500 mt-3">
              Loading available jobs...
            </p>
          )}

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 text-red-700 text-sm flex items-start gap-2">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
              <button
                onClick={loadJobs}
                className="ml-auto underline font-medium"
              >
                Retry
              </button>
            </div>
          )}
        </div>

        {/* Analysis loader */}
        {analyzing && (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <LoaderCircle
              size={38}
              className="animate-spin text-blue-600 mx-auto mb-4"
            />
            <h3 className="font-semibold text-slate-900">
              Analyzing your resume
            </h3>
            <p className="text-sm text-slate-500 mt-2">
              AI is comparing your resume with the selected job description.
              This may take a little while.
            </p>
          </div>
        )}

        {/* Results */}
        {analysis && !analyzing && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                  <p className="text-sm text-slate-500">Analysis for</p>
                  <h2 className="text-xl font-bold text-slate-900 mt-1">
                    {result.job?.title}
                  </h2>
                </div>

                <button
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="flex items-center justify-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  <RefreshCw size={16} />
                  Re-analyze
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <ScoreCircle score={analysis.ats_score} />
                  <p className="text-center font-semibold text-slate-900 mt-3">
                    ATS Match Score
                  </p>
                </div>

                <div className="bg-blue-50 rounded-2xl p-5">
                  <div className="flex items-center gap-2 text-blue-700 font-semibold mb-3">
                    <Target size={19} />
                    AI Summary
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {analysis.summary || "No summary was provided."}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <ResultList
                title="Matched Skills"
                items={analysis.matched_skills}
                icon={CheckCircle2}
                color="text-green-600"
                emptyText="No matched skills identified."
              />
              <ResultList
                title="Missing Skills"
                items={analysis.missing_skills}
                icon={XCircle}
                color="text-red-500"
                emptyText="No missing skills identified."
              />
              <ResultList
                title="Strengths"
                items={analysis.strengths}
                icon={CheckCircle2}
                color="text-green-600"
                emptyText="No strengths identified."
              />
              <ResultList
                title="Weaknesses"
                items={analysis.weaknesses}
                icon={AlertCircle}
                color="text-amber-600"
                emptyText="No weaknesses identified."
              />
            </div>

            <ResultList
              title="Suggestions to Improve Your Resume"
              items={analysis.suggestions}
              icon={Lightbulb}
              color="text-blue-600"
              emptyText="No suggestions available."
            />

            <p className="text-xs text-slate-400 text-center">
              This is an AI-generated estimate for guidance, not a guaranteed
              score from an employer's applicant tracking system.
            </p>
          </div>
        )}

        {!analysis && !analyzing && (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
              <Sparkles size={26} />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              Your analysis will appear here
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Select a job and click Analyze Resume to get your personalized
              results.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ATSScore;
