import {
  useState,
  useEffect,
  useCallback,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  FiUploadCloud,
  FiFileText,
  FiZap,
  FiCheckCircle,
  FiAlertTriangle,
  FiClock,
  FiTrendingUp,
  FiArrowRight,
  FiX,
  FiCopy,
  FiCheck,
  FiDownload,
  FiTrash2,
} from "react-icons/fi";
import { API_BASE_URL, getAuthHeaders } from "../lib/api";
import { useAuth } from "../context/auth-context";

interface Breakdown {
  keywords: number;
  formatting: number;
  impact: number;
  completeness: number;
}

interface RewriteItem {
  original: string;
  improved: string;
}

interface AnalysisData {
  atsScore: number;
  breakdown: Breakdown;
  matchedKeywords: string[];
  missingKeywords: string[];
  strengths: string[];
  recommendations: string[];
  rewrites: RewriteItem[];
  summary: string;
  engine?: string;
}

interface HistoryItem {
  _id: string;
  fileName: string;
  targetRole: string;
  atsScore: number;
  summary: string;
  createdAt: string;
  breakdown: Breakdown;
  matchedKeywords: string[];
  missingKeywords: string[];
  strengths: string[];
  recommendations: string[];
  rewrites: RewriteItem[];
}

const SAMPLE_RESUME = `Alex Rivera
alex.rivera@email.com | github.com/alexrivera | linkedin.com/in/alexrivera

SUMMARY
Full-Stack Software Engineer with 4+ years of experience building scalable web applications in TypeScript, React, and Node.js.

EXPERIENCE
Senior Frontend Engineer — NovaTech (2023 - Present)
- Architected a React and TypeScript design system used across 6 product teams, cutting UI development time by 35%.
- Optimized core dashboard API queries and bundle splitting, improving Lighthouse performance score from 64 to 95.
- Mentored 4 junior developers and led weekly code reviews in an Agile environment.

Software Engineer — CloudPulse (2021 - 2023)
- Built REST APIs in Node.js and Express backed by MongoDB and PostgreSQL serving 120,000+ monthly active users.
- Implemented automated CI/CD pipelines with Docker and GitHub Actions, reducing deployment failures by 40%.

SKILLS
TypeScript, JavaScript, React, Node.js, Express, MongoDB, SQL, Docker, Git, REST API, Tailwind CSS, Agile

EDUCATION
B.S. in Computer Science — State University`;

const SAMPLE_JD = `We are looking for a Software Engineer with strong TypeScript, React, Node.js, REST API, Docker, AWS, CI/CD, and testing experience to build high-throughput microservices and user-facing dashboards in an Agile team.`;

function Analyzer() {
  const [searchParams] = useSearchParams();
  const isDemo = searchParams.get("demo") === "true";
  const { token, isAuthenticated } = useAuth();

  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState(() =>
    isDemo ? SAMPLE_RESUME : ""
  );
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [jobDescription, setJobDescription] = useState(() =>
    isDemo ? SAMPLE_JD : ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    fileName: string;
    targetRole: string;
    analysis: AnalysisData;
  } | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const fetchHistory = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/resumes/history`, {
        headers: getAuthHeaders(token),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setHistory(data.history || []);
      }
    } catch {
      // Ignore history fetch errors
    }
  }, [token]);

  useEffect(() => {
    if (!isAuthenticated || !token) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/resumes/history`, {
          headers: getAuthHeaders(token),
        });
        const data = await res.json();
        if (!cancelled && res.ok && data.success) {
          setHistory(data.history || []);
        }
      } catch {
        // Ignore history fetch errors
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, token]);

  const runAnalysis = async (
    customText?: string,
    customRole?: string,
    customJd?: string,
    customFile?: File | null
  ) => {
    setError("");
    const activeFile = customFile !== undefined ? customFile : file;
    const activeText = customText !== undefined ? customText : resumeText;
    const activeRole = customRole !== undefined ? customRole : targetRole;
    const activeJd = customJd !== undefined ? customJd : jobDescription;

    if (!activeFile && activeText.trim().length < 30) {
      setError(
        "Please upload a resume file (.txt, .md, .pdf) or paste at least 30 characters of your resume."
      );
      return;
    }

    setLoading(true);
    try {
      let response: Response;
      if (activeFile) {
        const formData = new FormData();
        formData.append("resume", activeFile);
        formData.append("targetRole", activeRole);
        formData.append("jobDescription", activeJd);
        response = await fetch(`${API_BASE_URL}/resumes/analyze`, {
          method: "POST",
          headers: getAuthHeaders(token),
          body: formData,
        });
      } else {
        response = await fetch(`${API_BASE_URL}/resumes/analyze`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...getAuthHeaders(token),
          },
          body: JSON.stringify({
            resumeText: activeText,
            targetRole: activeRole,
            jobDescription: activeJd,
          }),
        });
      }

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Analysis failed. Please try again.");
      }

      setResult({
        fileName: data.fileName,
        targetRole: data.targetRole,
        analysis: data.analysis,
      });

      if (isAuthenticated) {
        void fetchHistory();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Analysis failed.";
      setError(
        msg === "Failed to fetch"
          ? "Cannot connect to the backend server on port 5000."
          : msg
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isDemo) return;
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/resumes/analyze`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...getAuthHeaders(token),
          },
          body: JSON.stringify({
            resumeText: SAMPLE_RESUME,
            targetRole: "Software Engineer",
            jobDescription: SAMPLE_JD,
          }),
        });
        const data = await response.json();
        if (!cancelled && response.ok && data.success) {
          setResult({
            fileName: data.fileName,
            targetRole: data.targetRole,
            analysis: data.analysis,
          });
        }
      } catch {
        // Ignore auto-demo network error on initial load
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isDemo, token]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setError("");
    }
  };

  const handleDragOver = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (!dropped) return;
    const lower = dropped.name.toLowerCase();
    if (![".txt", ".md", ".pdf"].some((ext) => lower.endsWith(ext))) {
      setError("Unsupported file type. Please upload a .txt, .md, or .pdf file.");
      return;
    }
    setFile(dropped);
    setError("");
  };

  const handleCopyRewrite = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  const handleDownloadReport = () => {
    if (!result) return;
    const { fileName, targetRole: role, analysis } = result;
    const lines = [
      `# ResumeX ATS Report — ${fileName}`,
      `Target Role: ${role}`,
      `ATS Score: ${analysis.atsScore}/100`,
      "",
      `## Summary`,
      analysis.summary,
      "",
      `## Breakdown`,
      `- Keywords: ${analysis.breakdown.keywords}%`,
      `- Formatting: ${analysis.breakdown.formatting}%`,
      `- Impact: ${analysis.breakdown.impact}%`,
      `- Completeness: ${analysis.breakdown.completeness}%`,
      "",
      `## Matched Keywords`,
      analysis.matchedKeywords.join(", ") || "None",
      "",
      `## Missing Keywords`,
      analysis.missingKeywords.join(", ") || "None",
      "",
      `## Recommendations`,
      ...analysis.recommendations.map((r) => `- ${r}`),
      "",
      `## Smart Bullet Rewrites`,
      ...analysis.rewrites.flatMap((rw, i) => [
        `### Rewrite ${i + 1}`,
        `- Original: ${rw.original}`,
        `- Improved: ${rw.improved}`,
      ]),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `resumex-report-${role.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteHistory = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/resumes/history/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(token),
      });
      if (res.ok) {
        setHistory((prev) => prev.filter((item) => item._id !== id));
      }
    } catch {
      // Ignore delete error
    }
  };

  const handleLoadSample = () => {
    setFile(null);
    setResumeText(SAMPLE_RESUME);
    setTargetRole("Software Engineer");
    setJobDescription(SAMPLE_JD);
    setError("");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runAnalysis();
  };

  const scoreColor = (score: number) => {
    if (score >= 85) return "text-emerald-600";
    if (score >= 70) return "text-indigo-600";
    if (score >= 55) return "text-amber-600";
    return "text-rose-600";
  };

  const scoreBarColor = (score: number) => {
    if (score >= 85) return "from-emerald-400 to-teal-500";
    if (score >= 70) return "from-indigo-500 to-purple-500";
    if (score >= 55) return "from-amber-400 to-orange-500";
    return "from-rose-400 to-red-500";
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pt-24 sm:pt-28 pb-20 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold uppercase tracking-wider">
              <FiZap className="size-3.5" />
              AI & ATS Workspace
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2">
              Resume Analyzer
            </h1>
            <p className="text-slate-600 text-sm sm:text-base mt-1">
              Upload your resume or paste text below to get an instant ATS score,
              keyword gap analysis, and bullet rewrites.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadSample}
            className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 text-slate-700 hover:text-indigo-600 text-sm font-semibold shadow-xs transition-all cursor-pointer"
          >
            <FiFileText className="size-4" />
            <span>Load Sample Resume</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Input Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-5"
          >
            {/* Target Role */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Target Role
              </label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              >
                <option value="Software Engineer">Software Engineer</option>
                <option value="Product Manager">Product Manager</option>
                <option value="Data Scientist">Data Scientist</option>
                <option value="UI/UX Designer">UI/UX Designer</option>
              </select>
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Upload Resume (.txt, .md, .pdf)
              </label>
              <label
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-5 transition-colors cursor-pointer text-center ${
                  isDragging
                    ? "border-indigo-500 bg-indigo-50/70"
                    : "border-slate-200 hover:border-indigo-400 bg-slate-50/60 hover:bg-indigo-50/30"
                }`}
              >
                <FiUploadCloud className="size-7 text-indigo-500 mb-2" />
                {file ? (
                  <div className="flex items-center gap-2 text-sm font-semibold text-indigo-700">
                    <span>{file.name}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setFile(null);
                      }}
                      className="p-0.5 rounded-full hover:bg-indigo-100 text-slate-500"
                      title="Remove file"
                    >
                      <FiX className="size-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="text-sm font-semibold text-slate-700">
                      Click to upload a file
                    </span>
                    <span className="text-xs text-slate-400 mt-0.5">
                      Max 5MB — or paste resume text below
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept=".txt,.md,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            {/* Resume Textarea */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Or Paste Resume Content
              </label>
              <textarea
                rows={7}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume text here..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 resize-y"
              />
            </div>

            {/* Job Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Job Description{" "}
                <span className="text-slate-400 font-normal normal-case">
                  (optional — improves keyword matching)
                </span>
              </label>
              <textarea
                rows={3}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the target job description to compare skills..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 resize-y"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl shadow-md shadow-indigo-600/20 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
            >
              <span>{loading ? "Analyzing Resume..." : "Analyze Resume"}</span>
              {!loading && <FiArrowRight className="size-4" />}
            </button>

            {!isAuthenticated && (
              <p className="text-xs text-center text-slate-500">
                <Link
                  to="/login"
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  Sign in
                </Link>{" "}
                to automatically save your analysis history.
              </p>
            )}
          </form>

          {/* Right Column: Results & History */}
          <div className="lg:col-span-7 space-y-6">
            {result ? (
              <>
                {/* Score Card */}
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        ATS Score Report • {result.targetRole}
                      </span>
                      <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                        {result.fileName}
                      </h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {result.analysis.engine === "openai"
                          ? "GPT-4o Engine"
                          : "ATS Heuristic Engine"}
                      </span>
                      <button
                        type="button"
                        onClick={handleDownloadReport}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                        title="Download Markdown Report"
                      >
                        <FiDownload className="size-3.5" />
                        <span>Export</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 flex items-baseline gap-2">
                    <span
                      className={`text-5xl font-black tracking-tight ${scoreColor(
                        result.analysis.atsScore
                      )}`}
                    >
                      {result.analysis.atsScore}
                    </span>
                    <span className="text-slate-400 text-lg font-medium">
                      / 100
                    </span>
                  </div>

                  <div className="w-full bg-slate-100 rounded-full h-3 mt-3 overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${scoreBarColor(
                        result.analysis.atsScore
                      )} transition-all duration-700`}
                      style={{ width: `${result.analysis.atsScore}%` }}
                    />
                  </div>

                  <p className="text-sm text-slate-600 mt-4 leading-relaxed">
                    {result.analysis.summary}
                  </p>

                  {/* 4 Breakdown Bars */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-100">
                    {(
                      [
                        ["Keywords", result.analysis.breakdown.keywords],
                        ["Formatting", result.analysis.breakdown.formatting],
                        ["Impact", result.analysis.breakdown.impact],
                        ["Completeness", result.analysis.breakdown.completeness],
                      ] as const
                    ).map(([label, val]) => (
                      <div
                        key={label}
                        className="p-3 rounded-2xl bg-slate-50 border border-slate-100"
                      >
                        <div className="text-xs font-semibold text-slate-500">
                          {label}
                        </div>
                        <div className="text-xl font-extrabold text-slate-900 mt-0.5">
                          {val}%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Keywords */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 uppercase tracking-wider">
                      <FiCheckCircle className="text-emerald-500 size-4" />
                      Matched Keywords ({result.analysis.matchedKeywords.length})
                    </h3>
                    <div className="flex flex-wrap gap-2 mt-4">
                      {result.analysis.matchedKeywords.length > 0 ? (
                        result.analysis.matchedKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-xs font-semibold"
                          >
                            {kw}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">
                          No target keywords matched yet.
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 uppercase tracking-wider">
                      <FiAlertTriangle className="text-amber-500 size-4" />
                      Missing Keywords ({result.analysis.missingKeywords.length})
                    </h3>
                    <div className="flex flex-wrap gap-2 mt-4">
                      {result.analysis.missingKeywords.length > 0 ? (
                        result.analysis.missingKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200/70 text-xs font-semibold"
                          >
                            + {kw}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-emerald-600 font-medium">
                          Great job — all core keywords are covered!
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Strengths & Recommendations */}
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-5">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 uppercase tracking-wider">
                      <FiTrendingUp className="text-indigo-600 size-4" />
                      Key Strengths
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {result.analysis.strengths.map((item, idx) => (
                        <li
                          key={idx}
                          className="text-sm text-slate-600 flex items-start gap-2"
                        >
                          <span className="text-emerald-500 font-bold">✓</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                      Actionable Recommendations
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {result.analysis.recommendations.map((item, idx) => (
                        <li
                          key={idx}
                          className="text-sm text-slate-600 flex items-start gap-2"
                        >
                          <span className="text-indigo-600 font-bold">→</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Smart Rewriter */}
                {result.analysis.rewrites.length > 0 && (
                  <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm">
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
                      Smart Bullet Rewrites
                    </h3>
                    <div className="space-y-4">
                      {result.analysis.rewrites.map((rw, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border border-slate-200/70 overflow-hidden"
                        >
                          <div className="p-3.5 bg-slate-50 text-xs sm:text-sm text-slate-500">
                            <span className="font-bold text-slate-700 mr-1.5">
                              Original:
                            </span>
                            {rw.original}
                          </div>
                          <div className="p-3.5 bg-indigo-50/50 text-xs sm:text-sm text-slate-800 border-t border-slate-200/70 flex items-start justify-between gap-3">
                            <div>
                              <span className="font-bold text-indigo-700 mr-1.5">
                                Improved:
                              </span>
                              {rw.improved}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopyRewrite(rw.improved, idx)}
                              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 text-xs font-semibold transition-colors cursor-pointer"
                              title="Copy improved bullet"
                            >
                              {copiedIdx === idx ? (
                                <>
                                  <FiCheck className="size-3.5 text-emerald-600" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <FiCopy className="size-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white border border-slate-200/80 rounded-3xl p-10 text-center shadow-sm">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
                  <FiFileText className="size-7" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  Ready to analyze your resume
                </h2>
                <p className="text-sm text-slate-500 max-w-md mx-auto mt-2">
                  Upload a resume file or paste your CV on the left, or click{" "}
                  <strong>Load Sample Resume</strong> to see an instant ATS
                  breakdown.
                </p>
              </div>
            )}

            {/* Saved History */}
            {isAuthenticated && history.length > 0 && (
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
                  <FiClock className="text-slate-500 size-4" />
                  Recent Analyses
                </h3>
                <div className="space-y-2.5">
                  {history.slice(0, 5).map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center gap-2 p-3.5 rounded-2xl bg-slate-50 hover:bg-indigo-50/50 border border-slate-100 hover:border-indigo-200 transition-all"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setResult({
                            fileName: item.fileName,
                            targetRole: item.targetRole,
                            analysis: {
                              atsScore: item.atsScore,
                              breakdown: item.breakdown,
                              matchedKeywords: item.matchedKeywords,
                              missingKeywords: item.missingKeywords,
                              strengths: item.strengths,
                              recommendations: item.recommendations,
                              rewrites: item.rewrites,
                              summary: item.summary,
                            },
                          })
                        }
                        className="flex-1 flex items-center justify-between text-left cursor-pointer"
                      >
                        <div>
                          <div className="text-sm font-semibold text-slate-800">
                            {item.fileName}
                          </div>
                          <div className="text-xs text-slate-500">
                            {item.targetRole} •{" "}
                            {new Date(item.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        <span
                          className={`text-base font-extrabold ${scoreColor(
                            item.atsScore
                          )}`}
                        >
                          {item.atsScore}/100
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteHistory(item._id)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Delete analysis"
                        aria-label="Delete analysis"
                      >
                        <FiTrash2 className="size-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analyzer;
