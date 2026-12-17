import { Link } from "react-router-dom";
import { FiUploadCloud, FiCpu, FiCheckSquare, FiArrowRight } from "react-icons/fi";

function HowItWorks() {
  const steps = [
    {
      step: "01",
      title: "Upload or Paste Your Resume",
      description:
        "Drop in a .txt, .md, or text-based .pdf resume, or paste your CV text directly into the analyzer workspace.",
      icon: <FiUploadCloud className="size-6 text-indigo-600" />,
    },
    {
      step: "02",
      title: "Add Role & Job Description",
      description:
        "Select your target role and optionally paste a job posting so ResumeX can benchmark your exact keyword and skill coverage.",
      icon: <FiCpu className="size-6 text-purple-600" />,
    },
    {
      step: "03",
      title: "Review Score & Apply Fixes",
      description:
        "Get an instant 0–100 ATS score, missing keyword list, and AI-assisted bullet point rewrites you can copy straight into your resume.",
      icon: <FiCheckSquare className="size-6 text-emerald-600" />,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 pt-28 pb-20 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-block px-3.5 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold uppercase tracking-wider">
            3 Simple Steps
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mt-3">
            How ResumeX Works
          </h1>
          <p className="text-slate-600 text-base sm:text-lg mt-4">
            Go from raw draft to interview-ready resume in under a minute.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mt-14">
          {steps.map((item) => (
            <div
              key={item.step}
              className="bg-white border border-slate-200/80 rounded-3xl p-7 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                    {item.icon}
                  </div>
                  <span className="text-2xl font-black text-slate-200">
                    {item.step}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  {item.title}
                </h2>
                <p className="text-slate-600 text-sm sm:text-base mt-2.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center flex flex-wrap justify-center gap-4">
          <Link
            to="/analyzer?demo=true"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-7 py-3.5 rounded-full shadow-md shadow-indigo-600/20 transition-all"
          >
            <span>Run Live Demo</span>
            <FiArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default HowItWorks;
