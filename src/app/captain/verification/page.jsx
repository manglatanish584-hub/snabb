
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ShieldCheck, CheckCircle } from "lucide-react";

const checks = [
  "Profile information reviewed",
  "Demo vehicle selection completed",
  "Safety guidelines reviewed",
];

export default function CaptainVerification() {
  const router = useRouter();
  const [completed, setCompleted] = useState([]);

  const toggleCheck = (item) => {
    setCompleted((old) =>
      old.includes(item)
        ? old.filter((x) => x !== item)
        : [...old, item]
    );
  };

  const finish = () => {
    if (completed.length !== checks.length) return;
    router.push("/captain/dashboard");
  };

  return (
    <main className="min-h-screen bg-[#070B14] text-white px-4 py-16">
      <div className="max-w-xl mx-auto">
        <button onClick={() => router.push("/captain/vehicles")}
          className="flex items-center gap-2 text-gray-400 mb-8 hover:text-cyan-400">
          <ArrowLeft size={18} /> Back
        </button>

        <div className="w-16 h-16 rounded-2xl bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center">
          <ShieldCheck size={32} className="text-cyan-400" />
        </div>

        <p className="text-cyan-400 uppercase tracking-widest text-sm font-bold mt-7">
          Step 3 of 4
        </p>
        <h1 className="text-3xl font-bold mt-2">Demo Verification</h1>
        <p className="text-gray-400 mt-3">
          Complete these sample checklist items to preview the next screen.
        </p>

        <div className="mt-8 space-y-3">
          {checks.map((item) => {
            const active = completed.includes(item);

            return (
              <button key={item} onClick={() => toggleCheck(item)}
                className={`w-full flex items-center gap-3 p-4 rounded-xl border text-left ${
                  active
                    ? "border-cyan-400/40 bg-cyan-400/10"
                    : "border-white/10 bg-white/[0.04]"
                }`}>
                <CheckCircle size={20}
                  className={active ? "text-cyan-400" : "text-gray-500"} />
                <span className="text-sm">{item}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 p-4 rounded-xl bg-amber-400/5 border border-amber-400/20 text-sm text-amber-200">
          This is a simulated checklist, not official identity, licence or vehicle verification.
        </div>

        <button onClick={finish} disabled={completed.length !== checks.length}
          className="w-full mt-6 py-4 rounded-xl bg-cyan-400 text-[#07111E] font-bold flex justify-center items-center gap-2 disabled:opacity-40">
          Open Demo Dashboard <ArrowRight size={19} />
        </button>
      </div>
    </main>
  );
}
