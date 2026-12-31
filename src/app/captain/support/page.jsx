
"use client";

import { useEffect, useState } from "react";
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
  Send,
  CircleHelp,
  CheckCircle,
  Clock,
} from "lucide-react";

const faqs = [
  {
    category: "Account",
    question: "How can I update my Captain profile?",
    answer:
      "Open My Profile from the demo dashboard and select Edit Profile to update the sample details.",
  },
  {
    category: "Account",
    question: "How can I access my Captain dashboard?",
    answer:
      "Use the Captain demo login page and continue through the demo flow.",
  },
  {
    category: "Rides",
    question: "Where can I see my previous rides?",
    answer:
      "Open Ride History from the demo dashboard to view sample ride records.",
  },
  {
    category: "Payments",
    question: "Where can I check my earnings?",
    answer:
      "Open Earnings & Payouts to see the sample weekly earnings breakdown.",
  },
  {
    category: "Rides",
    question: "Are these real ride requests?",
    answer:
      "No. This is a demo application. Ride requests and ride records shown here are sample data.",
  },
];

const categories = ["All", "Account", "Rides", "Payments"];
const STORAGE_KEY = "snabb_demo_support_requests";

const helpCards = [
  { name: "Account Help", icon: UserRound, category: "Account" },
  { name: "Ride Help", icon: CarFront, category: "Rides" },
  { name: "Payment Help", icon: Wallet, category: "Payments" },
];

export default function CaptainSupport() {
  const router = useRouter();

  const [activeFaq, setActiveFaq] = useState(null);
  const [category, setCategory] = useState("All");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [requests, setRequests] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load demo requests
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setRequests(parsed);
        }
      }
    } catch {
      console.error("Unable to load demo support requests.");
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save demo requests
  useEffect(() => {
    if (!isLoaded) return;

    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(requests)
      );
    } catch {
      console.error("Unable to save demo support requests.");
    }
  }, [requests, isLoaded]);

  const filteredFaqs =
    category === "All"
      ? faqs
      : faqs.filter((faq) => faq.category === category);

  const handleSubmit = (e) => {
    e.preventDefault();

    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (!cleanSubject || !cleanMessage) return;

    const newRequest = {
      id: Date.now(),
      subject: cleanSubject,
      message: cleanMessage,
      date: new Date().toLocaleString("en-IN"),
      status: "Demo Submitted",
    };

    setRequests((prev) => [newRequest, ...prev]);

    setSubject("");
    setMessage("");
    setSubmitted(true);
  };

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
            Find answers and explore the Snabb Captain demo help center.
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
                      <ChevronUp
                        className="text-cyan-400 shrink-0"
                      />
                    ) : (
                      <ChevronDown
                        className="text-cyan-400 shrink-0"
                      />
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
                Create a sample support request.
              </p>
            </div>
          </div>

          {submitted ? (
            <div className="bg-green-400/10 border border-green-400/20 rounded-xl p-5">
              <CheckCircle
                className="text-green-400 mb-3"
                size={28}
              />

              <p className="text-green-400 font-semibold">
                Demo request submitted!
              </p>

              <p className="text-gray-400 text-sm mt-2">
                Your sample request has been saved in this browser
                session. No support team was contacted.
              </p>

              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-cyan-400 text-sm font-semibold mt-4"
              >
                Submit another request
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >
              <div>
                <label
                  htmlFor="support-subject"
                  className="text-sm text-gray-400 block mb-2"
                >
                  Subject
                </label>

                <input
                  id="support-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Enter your query subject"
                  maxLength={100}
                  required
                  className="w-full bg-[#070B14] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-cyan-400 transition"
                />

                <p className="text-gray-500 text-xs text-right mt-1">
                  {subject.length}/100
                </p>
              </div>

              <div>
                <label
                  htmlFor="support-message"
                  className="text-sm text-gray-400 block mb-2"
                >
                  Message
                </label>

                <textarea
                  id="support-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your query..."
                  rows={4}
                  maxLength={1000}
                  required
                  className="w-full bg-[#070B14] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-cyan-400 resize-none transition"
                />

                <p className="text-gray-500 text-xs text-right mt-1">
                  {message.length}/1000
                </p>
              </div>

              <button
                type="submit"
                disabled={!subject.trim() || !message.trim()}
                className="flex items-center gap-2 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-40 disabled:cursor-not-allowed text-[#07111E] font-bold px-6 py-3 rounded-xl transition"
              >
                <Send size={17} />
                Submit Demo Request
              </button>
            </form>
          )}
        </section>

        {/* Request History */}
        <section className="mt-8">
          <div className="flex items-center gap-3 mb-5">
            <Clock
              className="text-cyan-400"
              size={22}
            />

            <h2 className="text-xl font-bold">
              Demo Request History
            </h2>
          </div>

          {requests.length === 0 ? (
            <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-7 text-center">
              <MessageCircle
                className="text-gray-500 mx-auto mb-3"
                size={30}
              />

              <p className="text-gray-400 text-sm">
                No demo support requests yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((request) => (
                <div
                  key={request.id}
                  className="bg-[#111B2B] border border-white/10 rounded-xl p-5"
                >
                  <div className="flex justify-between gap-3 flex-wrap">
                    <h3 className="font-semibold">
                      {request.subject}
                    </h3>

                    <span className="text-xs text-cyan-400">
                      {request.status}
                    </span>
                  </div>

                  <p className="text-gray-400 text-sm mt-3 whitespace-pre-wrap">
                    {request.message}
                  </p>

                  <p className="text-gray-500 text-xs mt-3">
                    {request.date}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Demo Notice */}
        <div className="mt-8 p-4 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04]">
          <p className="text-xs text-gray-400 text-center">
            Demo only — support requests are stored temporarily
            in this browser session. They are not sent to a
            real support team or stored on a server.
          </p>
        </div>

      </div>
    </main>
  );
}
