import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowLeft, Inbox } from "lucide-react";
import { AuthContext } from "../authContext/AuthProvider";
import Navbar from "../components/Navbar";

export default function AssignGig({ gig, onBack }) {
  const { isLoggedIn, setIsLoggedIn, authLoading } = useContext(AuthContext);
  const [bids, setbids] = useState([]);
  const [loading, setloading] = useState("");
  const [dataloading, setdataloading] = useState(false);
  const navigate = useNavigate();

  const findBids = async () => {
    setdataloading(true);
    const response = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/bids/${gig._id}`, {
      method: "GET",
      credentials: "include",
    });
    const data = await response.json();
    setdataloading(false);
    if (data.status === "ok") {
      setbids(data.bids);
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
    findBids();
  }, [authLoading, isLoggedIn]);

  const handleSubmit = async (val) => {
    setloading(val._id);
    const response = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/bids/${val._id}/offer`, {
      method: "PATCH",
      credentials: "include",
    });
    const temp = await response.json();
    setloading("");
    if (temp.status === "ok") {
      toast.success("Offer sent to freelancer!");
      if (onBack) onBack();
    } else {
      toast.error(temp.error);
      if (temp.error === "Session Expired") {
        setIsLoggedIn(false);
        navigate("/login");
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9ff] flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Gigs
        </button>

        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Bids for "{gig.title}"
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Budget: ₹{gig.budget} • Select one bidder to assign this gig.
          </p>
        </div>

        {dataloading ? (
          <div className="flex justify-center py-20">
            <span className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : bids.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <Inbox className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-slate-800">No bids yet</h3>
            <p className="text-sm text-slate-500 mt-1">
              Freelancers haven't placed any bids on this gig yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {bids.map((val) => (
              <div
                key={val._id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-semibold text-slate-900">
                      {val.bidderName || val.email || "Anonymous"}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
                      ★ {val.freelancerRating ? val.freelancerRating.toFixed(1) : "New"} ({val.freelancerReviewCount || 0})
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                      ₹{val.price}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">{val.message}</p>
                </div>

                <button
                  disabled={loading === val._id}
                  onClick={() => handleSubmit(val)}
                  className="shrink-0 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition flex items-center justify-center"
                >
                  {loading === val._id ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Send Offer"
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
