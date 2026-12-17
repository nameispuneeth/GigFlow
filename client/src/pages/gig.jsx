import { useState, useContext, useEffect } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { ArrowRight, X } from "lucide-react";
import { AuthContext } from "../authContext/AuthProvider";
import Navbar from "../components/Navbar";

export default function Gig() {
  const { isLoggedIn, setIsLoggedIn, authLoading } = useContext(AuthContext);
  const [budget, setBudget] = useState("");
  const [title, settitle] = useState("");
  const [desc, setdesc] = useState("");
  const [category, setCategory] = useState("Frontend");
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [loading, setloading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!desc.trim()) {
      toast.error("Description is required");
      return;
    }
    if (Number(budget) <= 0) {
      toast.error("Budget must be greater than 0");
      return;
    }
    setloading(true);
    const response = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/gigs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ title, desc, budget: Number(budget), category, skills }),
    });
    const data = await response.json();
    setloading(false);
    if (data.status === "error") {
      toast.error(data.error);
      if (data.error === "Session Expired") {
        setIsLoggedIn(false);
        navigate("/login");
      }
    } else {
      toast.success("Gig posted successfully");
      navigate("/mygigs");
    }
  };

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      toast.error("Login Required");
      navigate("/login");
    }
  }, [authLoading, isLoggedIn, navigate]);

  return (
    <div className="min-h-screen bg-[#f8f9ff] flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-lg bg-white p-8 rounded-3xl border border-[#e1e5f6] shadow-sm space-y-5"
        >
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Post a New Gig</h1>
            <p className="text-sm text-slate-500 mt-1">
              Describe your project and set a budget to start receiving bids.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Gig Title
            </label>
            <input
              type="text"
              placeholder="e.g., Build a responsive landing page"
              required
              value={title}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              onChange={(e) => settitle(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              rows={4}
              value={desc}
              required
              onChange={(e) => setdesc(e.target.value)}
              placeholder="Outline the scope, deliverables, and timeline..."
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              {["Frontend", "Backend", "Fullstack", "UI/UX", "Scripts", "Other"].map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Skills (press Enter to add)
            </label>
            <div className="w-full min-h-[44px] px-3 py-2 border border-slate-300 rounded-xl flex flex-wrap items-center gap-2 focus-within:ring-2 focus-within:ring-[#3050e0] focus-within:border-[#3050e0] bg-white">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#eef1ff] text-[#3050e0] text-xs font-semibold"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => setSkills(skills.filter((s) => s !== skill))}
                    aria-label={`Remove ${skill}`}
                    className="hover:text-[#0f1530] transition"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                type="text"
                placeholder={skills.length === 0 ? "e.g., React, Tailwind, Node.js" : "Add skill..."}
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    const val = skillInput.trim().replace(/,$/, "");
                    if (val && !skills.includes(val)) {
                      setSkills([...skills, val]);
                    }
                    setSkillInput("");
                  } else if (e.key === "Backspace" && !skillInput && skills.length > 0) {
                    setSkills(skills.slice(0, -1));
                  }
                }}
                className="flex-1 min-w-[120px] text-sm focus:outline-none bg-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Budget (₹)
            </label>
            <div className="flex items-center border border-slate-300 rounded-xl px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500">
              <span className="text-slate-500 font-semibold mr-2">₹</span>
              <input
                type="number"
                placeholder="5000"
                required
                min={1}
                value={budget}
                className="w-full text-sm focus:outline-none"
                onChange={(e) => {
                  if (e.target.value === "" || Number(e.target.value) >= 0) {
                    setBudget(e.target.value);
                  }
                }}
              />
            </div>
          </div>

          <button
            disabled={loading}
            className="w-full bg-[#3050e0] hover:bg-[#2541c4] disabled:opacity-60 text-white font-semibold py-2.5 rounded-full transition flex items-center justify-center gap-2 shadow-sm"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                Publish Gig
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </main>
    </div>
  );
}
