import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Search, IndianRupee, HandCoins, X } from "lucide-react";
import { AuthContext } from "../authContext/AuthProvider";
import Navbar from "../components/Navbar";

export default function Bid() {
  const { isLoggedIn, setIsLoggedIn, authLoading } = useContext(AuthContext);
  const [loading, setloading] = useState("");
  const navigate = useNavigate();
  const [gigs, setgigs] = useState([]);
  const [dataloading, setdataloading] = useState(false);
  const [search, setSearch] = useState("");
  const [minBudget, setminBudget] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [bidModalGig, setBidModalGig] = useState(null);
  const [bidMessage, setBidMessage] = useState("");
  const [bidPrice, setBidPrice] = useState("");

  const getAllGigs = async () => {
    setdataloading(true);
    const response = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/gigs`, {
      method: "GET",
      credentials: "include",
    });
    const data = await response.json();
    setdataloading(false);
    if (data.status === "ok") {
      setgigs(data.gigs);
    } else {
      toast.error(data.error);
      if (data.error === "Session Expired") {
        setIsLoggedIn(false);
        navigate("/login");
      }
    }
  };

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      toast.error("Login Required");
      navigate("/login");
      return;
    }
    getAllGigs();
  }, [authLoading, isLoggedIn]);

  const openBidModal = (gig) => {
    setBidModalGig(gig);
    setBidMessage("");
    setBidPrice(String(gig.budget || ""));
  };

  const handleBidSubmit = async (e) => {
    e.preventDefault();
    if (!bidMessage.trim() || !bidPrice) {
      toast.error("All fields are required");
      return;
    }
    if (Number(bidPrice) <= 0) {
      toast.error("Price must be greater than 0");
      return;
    }
    setloading(bidModalGig._id);
    const response = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/bids`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: bidModalGig._id,
        message: bidMessage.trim(),
        price: Number(bidPrice),
      }),
    });
    const bdata = await response.json();
    setloading("");
    if (bdata.status === "ok") {
      setgigs(gigs.filter((item) => item._id !== bidModalGig._id));
      setBidModalGig(null);
      toast.success("Your bid was sent successfully");
    } else {
      toast.error(bdata.error);
      if (bdata.error === "Session Expired") {
        setIsLoggedIn(false);
        navigate("/login");
      }
    }
  };

  const filteredGigs = gigs.filter((gig) => {
    const matchedText =
      search === "" ||
      gig.title.toLowerCase().includes(search.toLowerCase()) ||
      gig.description.toLowerCase().includes(search.toLowerCase()) ||
      (gig.skills || []).some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchedBudget = minBudget === "" || gig.budget >= Number(minBudget);
    const matchedCategory = selectedCategory === "All" || gig.category === selectedCategory;
    return matchedText && matchedBudget && matchedCategory;
  });

  return (
    <div className="min-h-screen bg-[#f8f9ff] flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Open Gigs</h1>
            <p className="text-slate-600 text-sm mt-1">
              Browse available projects and submit your bid.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search gigs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full sm:w-56"
              />
            </div>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                placeholder="Min budget"
                value={minBudget}
                onChange={(e) => setminBudget(e.target.value)}
                className="pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full sm:w-36"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {["All", "Frontend", "Backend", "Fullstack", "UI/UX", "Scripts", "Other"].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                selectedCategory === cat
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {dataloading ? (
          <div className="flex justify-center py-20">
            <span className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredGigs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <HandCoins className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-slate-800">No open gigs found</h3>
            <p className="text-sm text-slate-500 mt-1">
              Try adjusting your search or check back later for new postings.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGigs.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h2 className="text-lg font-bold text-slate-900 leading-snug">
                      {item.title}
                    </h2>
                    <span className="shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                      ₹{item.budget}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-3">
                    Posted by <span className="font-medium text-slate-700">{item.postedBy}</span>
                    {item.category && (
                      <span className="ml-2 px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                        {item.category}
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4 line-clamp-4">
                    {item.description}
                  </p>
                  {item.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {item.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  disabled={loading === item._id}
                  onClick={() => openBidModal(item)}
                  className="w-full bg-[#3050e0] hover:bg-[#2541c4] disabled:opacity-60 text-white font-semibold py-2.5 rounded-full text-sm transition flex items-center justify-center"
                >
                  {loading === item._id ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Place Bid"
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {bidModalGig && (
        <div className="fixed inset-0 z-50 bg-[#0f1530]/40 backdrop-blur-sm flex items-center justify-center px-4">
          <form
            onSubmit={handleBidSubmit}
            className="w-full max-w-md bg-white rounded-3xl border border-[#e1e5f6] p-7 shadow-xl space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-[#0f1530]">
                  Place a Bid
                </h2>
                <p className="text-xs text-[#5b6178] mt-1">
                  {bidModalGig.title} • Budget ₹{bidModalGig.budget}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBidModalGig(null)}
                className="p-1.5 rounded-full text-[#5b6178] hover:bg-[#eef1ff] hover:text-[#0f1530] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0f1530] mb-1.5">
                Your Pitch
              </label>
              <textarea
                rows={4}
                required
                value={bidMessage}
                onChange={(e) => setBidMessage(e.target.value)}
                placeholder="Explain why you're a great fit and your approach..."
                className="w-full px-3.5 py-2.5 border border-[#e1e5f6] rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3050e0] focus:border-[#3050e0]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0f1530] mb-1.5">
                Your Price (₹)
              </label>
              <input
                type="number"
                required
                min={1}
                value={bidPrice}
                onChange={(e) => setBidPrice(e.target.value)}
                placeholder="Enter amount"
                className="w-full px-3.5 py-2.5 border border-[#e1e5f6] rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3050e0] focus:border-[#3050e0]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setBidModalGig(null)}
                className="px-5 py-2.5 rounded-full text-sm font-medium text-[#5b6178] hover:bg-[#eef1ff] transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading === bidModalGig._id}
                className="bg-[#3050e0] hover:bg-[#2541c4] disabled:opacity-60 text-white text-sm font-semibold px-6 py-2.5 rounded-full transition"
              >
                {loading === bidModalGig._id ? "Submitting..." : "Submit Bid"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
