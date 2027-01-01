
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Headphones,
  ChevronDown,
  ChevronUp,
  UserRound,
  CarFront,
  Wallet,
  MessageCircle,
  CircleHelp,
  Info,
  Clock,
} from "lucide-react";

const faqs = [
  {
    category: "Account",
    question: "How can I update my Captain profile?",
    answer:
      "Open My Profile from the Captain dashboard to review and update the profile details currently supported by the application.",
  },
  {
    category: "Account",
    question: "How can I access my Captain dashboard?",
    answer:
      "Use the Captain login page with your registered account details.",
  },
  {
    category: "Rides",
    question: "Where can I see my previous rides?",
    answer:
      "Open Ride History from the Captain dashboard. Ride records will appear when a verified captain-to-ride database relationship is available.",
  },
  {
    category: "Payments",
    question: "Where can I check my earnings?",
    answer:
      "Open Earnings & Payouts. Verified earnings are not currently available in this prototype.",
  },
  {
    category: "Rides",
    question: "Are these real ride requests?",
    answer:
      "No. Snabb is currently a prototype. It does not provide real-world ride dispatch or commercial ride operations.",
  },
];

const categories = ["All", "Account", "Rides", "Payments"];

const helpCards = [
  { name: "Account Help", icon: UserRound, category: "Account" },
  { name: "Ride Help", icon: CarFront, category: "Rides" },
  { name: "Payment Help", icon: Wallet, category: "Payments" },
];

export default function CaptainSupport() {
  const router = useRouter();

  const [activeFaq, setActiveFaq] = useState(null);
  const [category, setCategory] = useState("All");

  const filteredFaqs =
    category === "All"
      ? faqs
      : faqs.filter((faq) => faq.category === category);

  return (
    <main className="min-h-screen bg-[#070B14] text-white px-5 py-8 md:px-10">
      <div className="max-w-5xl mx-auto">

        {/* Back Button */}
        <button
          type="button"
          onClick={() => router.push("/captain/dashboard")}
          className="flex items-center gap-2 text-gray-400 hover:text-cyan-400 mb-8 transition"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        {/* Hero */}
        <div className="bg-gradient-to-br from-cyan-500/20 to-blue-600/10 border border-cyan-400/20 rounded-3xl p-7 md:p-10 mb-8">
          <Headphones
            className="text-cyan-400 mb-5"
            size={38}
          />

          <p className="text-cyan-400 text-xs font-bold uppercase tracking-widest mb-2">
            Captain Help Center
          </p>

          <h1 className="text-3xl md:text-4xl font-bold">
            How can we help?
          </h1>

          <p className="text-gray-400 mt-3 max-w-xl">
            Find answers to common questions about your Snabb
            Captain account and prototype features.
          </p>
        </div>

        {/* Help Categories */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-9">
          {helpCards.map((item) => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                key={item.name}
                onClick={() => {
                  setCategory(item.category);
                  setActiveFaq(null);
                }}
                className="text-left bg-[#111B2B] border border-white/10 rounded-2xl p-5 hover:border-cyan-400/40 transition"
              >
                <Icon
                  className="text-cyan-400 mb-3"
                  size={25}
                />

                <h3 className="font-semibold">
                  {item.name}
                </h3>

                <p className="text-gray-500 text-xs mt-2">
                  Explore related questions
                </p>
              </button>
            );
          })}
        </div>

        {/* FAQs */}
        <section className="mb-10">
          <div className="flex items-center gap-3 mb-5">
            <CircleHelp
              className="text-cyan-400"
              size={23}
            />

            <h2 className="text-xl font-bold">
              Frequently Asked Questions
            </h2>
          </div>

          {/* Category Filters */}
          <div className="flex gap-2 flex-wrap mb-5">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setCategory(item);
                  setActiveFaq(null);
                }}
                aria-pressed={category === item}
                className={`px-4 py-2 rounded-xl text-sm transition ${
                  category === item
                    ? "bg-cyan-400 text-[#07111E] font-semibold"
                    : "bg-[#111B2B] text-gray-400 border border-white/10 hover:border-cyan-400/30"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {/* FAQ List */}
          <div className="space-y-3">
            {filteredFaqs.map((faq) => {
              const isOpen = activeFaq === faq.question;

              return (
                <div
                  key={faq.question}
                  className="bg-[#111B2B] border border-white/10 rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setActiveFaq(
                        isOpen ? null : faq.question
                      )
                    }
                    className="w-full flex justify-between items-center gap-4 text-left p-5 hover:bg-white/[0.02] transition"
                  >
                    <div>
                      <span className="text-cyan-400 text-[10px] uppercase tracking-wider font-bold">
                        {faq.category}
                      </span>

                      <p className="font-medium mt-1">
                        {faq.question}
                      </p>
                    </div>

                    {isOpen ? (
                      <ChevronUp className="text-cyan-400 shrink-0" />
                    ) : (
                      <ChevronDown className="text-cyan-400 shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <p className="px-5 pb-5 text-gray-400 text-sm leading-6 border-t border-white/5 pt-4">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Contact Support */}
        <section className="bg-[#111B2B] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <MessageCircle
              className="text-cyan-400"
              size={23}
            />

            <div>
              <h2 className="text-xl font-bold">
                Contact Support
              </h2>

              <p className="text-gray-500 text-xs mt-1">
                Support request submission is not connected yet.
              </p>
            </div>
          </div>

          <div className="bg-cyan-400/[0.04] border border-cyan-400/15 rounded-xl p-5">
            <Info
              className="text-cyan-400 mb-3"
              size={27}
            />

            <p className="text-gray-200 font-semibold">
              Support system setup pending
            </p>

            <p className="text-gray-400 text-sm mt-2 leading-6">
              A support request database and secure submission
              flow have not been configured yet. This form will
              become available after that setup is completed.
            </p>
          </div>
        </section>

        {/* Request History */}
        <section className="mt-8">
          <div className="flex items-center gap-3 mb-5">
            <Clock
              className="text-cyan-400"
              size={22}
            />

            <h2 className="text-xl font-bold">
              Support Request History
            </h2>
          </div>

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-7 text-center">
            <MessageCircle
              className="text-gray-500 mx-auto mb-3"
              size={30}
            />

            <p className="text-gray-300 font-semibold">
              Support history is not connected
            </p>

            <p className="text-gray-500 text-sm mt-2">
              Submitted requests will appear here after the
              support database is configured.
            </p>
          </div>
        </section>

        {/* Information Notice */}
        <div className="mt-8 p-4 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04]">
          <p className="text-xs text-gray-400 text-center">
            Prototype support center — no support requests are
            currently submitted or stored.
          </p>
        </div>

      </div>
    </main>
  );
}
