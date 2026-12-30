import { useState } from "react";
import {
  Sparkles,
  Plus,
  X,
  Compass,
  BookOpen,
  Target,
  GraduationCap,
  Route,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { toast } from "react-toastify";
import careerService from "../../services/careerService";

const CareerCard = ({ recommendation, index }) => {
  const [expanded, setExpanded] = useState(index === 0);

  const {
    career,
    description,
    required_skills = [],
    skills_to_learn = [],
    learning_roadmap = [],
  } = recommendation;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex gap-4">
            <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Compass size={24} />
            </div>

            <div>
              <p className="text-xs font-semibold text-blue-600 mb-1">
                CAREER OPTION {index + 1}
              </p>
              <h2 className="text-xl font-bold text-slate-900">{career}</h2>
            </div>
          </div>

          <button
            onClick={() => setExpanded((current) => !current)}
            className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            {expanded ? "Show less" : "Explore roadmap"}
            {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>

        <p className="text-slate-600 text-sm leading-relaxed mt-5">
          {description}
        </p>

        <div className="grid md:grid-cols-2 gap-5 mt-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Target size={17} className="text-green-600" />
              <h3 className="font-semibold text-slate-800 text-sm">
                Relevant skills
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {required_skills.length ? (
                required_skills.map((skill, i) => (
                  <span
                    key={i}
                    className="px-3 py-1.5 rounded-lg bg-green-50 text-green-700 text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-xs text-slate-400">Not specified</p>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <GraduationCap size={18} className="text-orange-600" />
              <h3 className="font-semibold text-slate-800 text-sm">
                Skills to learn
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {skills_to_learn.length ? (
                skills_to_learn.map((skill, i) => (
                  <span
                    key={i}
                    className="px-3 py-1.5 rounded-lg bg-orange-50 text-orange-700 text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-xs text-slate-400">Not specified</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50 p-6">
          <div className="flex items-center gap-2 mb-5">
            <Route size={19} className="text-blue-600" />
            <h3 className="font-semibold text-slate-900">Learning Roadmap</h3>
          </div>

          {learning_roadmap.length ? (
            <div className="space-y-4">
              {learning_roadmap.map((step, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-8 h-8 shrink-0 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold">
                    {i + 1}
                  </div>

                  <div className="flex-1 bg-white rounded-xl border border-slate-200 p-4">
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {step}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              No learning roadmap provided.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

const CareerGuidance = () => {
  const [interestInput, setInterestInput] = useState("");
  const [interests, setInterests] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasGenerated, setHasGenerated] = useState(false);

  const addInterest = () => {
    const value = interestInput.trim();

    if (!value) return;

    if (interests.some((item) => item.toLowerCase() === value.toLowerCase())) {
      toast.info("This interest is already added");
      return;
    }

    setInterests((current) => [...current, value]);
    setInterestInput("");
  };

  const removeInterest = (value) => {
    setInterests((current) => current.filter((item) => item !== value));
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addInterest();
    }
  };

  const generateRecommendations = async () => {
    try {
      setLoading(true);
      setError("");
      setRecommendations([]);

      const response = await careerService.getRecommendations(interests);

      if (!response.success) {
        throw new Error(
          response.message || "Unable to generate recommendations",
        );
      }

      const data = response.data?.recommendations || [];

      setRecommendations(data);
      setHasGenerated(true);

      if (data.length === 0) {
        toast.info("No career recommendations were returned");
      } else {
        toast.success("Career recommendations generated");
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Failed to generate career recommendations";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="mb-8">
          <p className="text-sm font-semibold text-blue-600 mb-2">
            AI-POWERED CAREER PLANNING
          </p>

          <h1 className="text-3xl font-bold text-slate-900">Career Guidance</h1>

          <p className="text-slate-500 mt-2 max-w-2xl">
            Discover career paths that match your skills and interests. Get a
            personalized learning roadmap to move towards your goals.
          </p>
        </div>

        {/* Input section */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <Sparkles size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Tell us about your interests
              </h2>
              <p className="text-sm text-slate-500">
                Your saved profile skills will be considered automatically.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={interestInput}
              onChange={(e) => setInterestInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. Backend Development, AI, Cloud Computing"
              className="flex-1 px-4 py-3 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button
              onClick={addInterest}
              disabled={!interestInput.trim()}
              className="px-5 py-3 border border-slate-300 rounded-xl text-slate-700 font-semibold hover:bg-slate-50 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Plus size={18} />
              Add interest
            </button>
          </div>

          {interests.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold text-slate-500 mb-2">
                YOUR INTERESTS
              </p>

              <div className="flex flex-wrap gap-2">
                {interests.map((interest) => (
                  <span
                    key={interest}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 text-blue-700 text-sm font-medium"
                  >
                    {interest}
                    <button
                      onClick={() => removeInterest(interest)}
                      aria-label={`Remove ${interest}`}
                      className="hover:text-red-600"
                    >
                      <X size={15} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-slate-100">
            <button
              onClick={generateRecommendations}
              disabled={loading}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                <LoaderCircle size={19} className="animate-spin" />
              ) : (
                <Sparkles size={19} />
              )}

              {loading
                ? "Generating recommendations..."
                : "Generate Career Guidance"}
            </button>

            <p className="text-xs text-slate-400 mt-3">
              You can generate recommendations using your saved skills, your
              interests, or both.
            </p>
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 text-red-700 text-sm flex items-start gap-2">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              {error}
            </div>
          )}
        </div>

        {/* Loading state */}
        {loading && (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <LoaderCircle
              size={38}
              className="animate-spin text-blue-600 mx-auto mb-4"
            />
            <h3 className="font-semibold text-slate-900">
              Finding your career paths
            </h3>
            <p className="text-sm text-slate-500 mt-2">
              Gemini is evaluating your skills and interests. This may take a
              little while.
            </p>
          </div>
        )}

        {/* Recommendations */}
        {!loading && recommendations.length > 0 && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Recommended Career Paths
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Explore the careers and learning roadmaps generated for you.
                </p>
              </div>

              <button
                onClick={generateRecommendations}
                className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                <RefreshCw size={16} />
                Regenerate
              </button>
            </div>

            <div className="space-y-5">
              {recommendations.map((recommendation, index) => (
                <CareerCard
                  key={`${recommendation.career}-${index}`}
                  recommendation={recommendation}
                  index={index}
                />
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && recommendations.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
              <BookOpen size={26} />
            </div>

            <h2 className="text-lg font-semibold text-slate-900">
              {hasGenerated
                ? "No recommendations available"
                : "Your career roadmap starts here"}
            </h2>

            <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
              {hasGenerated
                ? "Try adding more interests or skills to your profile and generate again."
                : "Add your interests and generate personalized career recommendations based on your saved profile skills."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CareerGuidance;
