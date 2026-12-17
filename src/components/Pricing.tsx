import { Link } from "react-router-dom";
import { FiCheck } from "react-icons/fi";

function Pricing() {
  const plans = [
    {
      name: "Starter",
      price: "$0",
      period: "forever",
      description: "Everything you need to check your resume and fix ATS gaps.",
      features: [
        "Unlimited ATS heuristic scans",
        "Keyword & skill gap matching",
        "4-part score breakdown",
        "Sample bullet point rewrites",
      ],
      cta: "Start Free",
      to: "/analyzer",
      highlighted: false,
    },
    {
      name: "Pro Job Seeker",
      price: "$12",
      period: "/ month",
      description: "For active applicants tailoring resumes for multiple roles.",
      features: [
        "Everything in Starter",
        "GPT-4o deep semantic analysis",
        "Unlimited saved analysis history",
        "Role-specific rewrite suggestions",
      ],
      cta: "Get Started",
      to: "/signup",
      highlighted: true,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 pt-28 pb-20 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-block px-3.5 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold uppercase tracking-wider">
            Simple Pricing
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mt-3">
            Start free, upgrade when you need more
          </h1>
          <p className="text-slate-600 text-base sm:text-lg mt-4">
            No hidden fees. Test your resume right away with zero credit card
            required.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-14">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-3xl p-8 flex flex-col justify-between ${
                plan.highlighted
                  ? "bg-slate-900 text-white shadow-2xl border border-slate-800"
                  : "bg-white text-slate-900 border border-slate-200/80 shadow-sm"
              }`}
            >
              <div>
                <h2 className="text-xl font-bold">{plan.name}</h2>
                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-4xl font-black">{plan.price}</span>
                  <span
                    className={
                      plan.highlighted ? "text-slate-400" : "text-slate-500"
                    }
                  >
                    {plan.period}
                  </span>
                </div>
                <p
                  className={`text-sm mt-3 ${
                    plan.highlighted ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  {plan.description}
                </p>

                <ul className="mt-6 space-y-3">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2.5 text-sm">
                      <FiCheck
                        className={`size-4 shrink-0 ${
                          plan.highlighted
                            ? "text-emerald-400"
                            : "text-indigo-600"
                        }`}
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to={plan.to}
                className={`mt-8 block text-center py-3 rounded-xl font-semibold transition-all ${
                  plan.highlighted
                    ? "bg-indigo-600 hover:bg-indigo-500 text-white"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-900"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Pricing;
