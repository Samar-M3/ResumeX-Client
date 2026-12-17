import { Link } from "react-router-dom";
import {
  HiOutlineDocumentCheck,
  HiOutlineSparkles,
  HiOutlineBriefcase,
  HiOutlinePresentationChartBar,
  HiOutlineKey,
  HiOutlineClock,
} from "react-icons/hi2";
import { FiArrowRight } from "react-icons/fi";

function Features() {
  const features = [
    {
      title: "Real-Time ATS Scoring",
      description:
        "Simulate how modern Applicant Tracking Systems parse your resume across keywords, formatting, impact, and section completeness.",
      icon: <HiOutlineDocumentCheck className="size-6 text-indigo-600" />,
      bg: "bg-indigo-50",
    },
    {
      title: "Job Description Matching",
      description:
        "Paste any target job posting to compare your resume against exact role requirements and surface missing high-value keywords.",
      icon: <HiOutlineBriefcase className="size-6 text-emerald-600" />,
      bg: "bg-emerald-50",
    },
    {
      title: "Smart Bullet Rewriter",
      description:
        "Turn passive duty statements into quantified, action-verb-led achievement bullets that recruiters notice in 6 seconds.",
      icon: <HiOutlineSparkles className="size-6 text-purple-600" />,
      bg: "bg-purple-50",
    },
    {
      title: "Skill Gap Breakdown",
      description:
        "Spot missing technical and domain competencies tailored to Software Engineering, Product Management, Data Science, or Design.",
      icon: <HiOutlinePresentationChartBar className="size-6 text-amber-600" />,
      bg: "bg-amber-50",
    },
    {
      title: "Keyword Optimization",
      description:
        "See matched vs. missing keywords at a glance so you can tailor your CV without keyword-stuffing.",
      icon: <HiOutlineKey className="size-6 text-rose-600" />,
      bg: "bg-rose-50",
    },
    {
      title: "Saved Analysis History",
      description:
        "Create a free account to track how your ATS score improves across iterations and different target roles.",
      icon: <HiOutlineClock className="size-6 text-blue-600" />,
      bg: "bg-blue-50",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 pt-28 pb-20 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-block px-3.5 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold uppercase tracking-wider">
            Platform Capabilities
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mt-3">
            Built to get your resume past the filter
          </h1>
          <p className="text-slate-600 text-base sm:text-lg mt-4 leading-relaxed">
            Every feature in ResumeX is engineered to give you transparent,
            actionable feedback before you hit apply.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mt-14">
          {features.map((item) => (
            <div
              key={item.title}
              className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all"
            >
              <div
                className={`w-12 h-12 rounded-xl ${item.bg} flex items-center justify-center mb-5`}
              >
                {item.icon}
              </div>
              <h2 className="text-xl font-bold text-slate-900">{item.title}</h2>
              <p className="text-slate-600 text-sm sm:text-base mt-2.5 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <div className="text-center mt-14">
          <Link
            to="/analyzer"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-7 py-3.5 rounded-full shadow-md shadow-indigo-600/20 transition-all"
          >
            <span>Try the Analyzer Now</span>
            <FiArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Features;
