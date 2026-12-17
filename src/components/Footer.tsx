import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200/80 py-10 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
        <div className="flex items-center gap-2 font-bold text-slate-900">
          <span>
            Resume<span className="text-indigo-600">X</span>
          </span>
          <span className="text-slate-300">•</span>
          <span className="font-normal text-slate-500">
            AI-Powered Resume Analyzer
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6 font-medium">
          <Link to="/analyzer" className="hover:text-indigo-600 transition-colors">
            Analyzer
          </Link>
          <Link to="/features" className="hover:text-indigo-600 transition-colors">
            Features
          </Link>
          <Link to="/howitworks" className="hover:text-indigo-600 transition-colors">
            How it Works
          </Link>
          <Link to="/pricing" className="hover:text-indigo-600 transition-colors">
            Pricing
          </Link>
        </div>

        <div className="text-xs text-slate-400">
          © {new Date().getFullYear()} ResumeX. Built for job seekers.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
