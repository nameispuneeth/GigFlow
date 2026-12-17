import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { FileText } from "lucide-react";
import Swal from "sweetalert2";
import { AuthContext } from "../authContext/AuthProvider";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";

export default function MyBids() {
  const { isLoggedIn, setIsLoggedIn, authLoading } = useContext(AuthContext);
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setloading] = useState(false);

  const getUserBids = async () => {
    setloading(true);
    const response = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/getuserbids`, {
      method: "GET",
      credentials: "include",
    });
    const resData = await response.json();
    setloading(false);
    if (resData.status === "ok") {
      setData(resData.bids);
    } else {
      toast.error(resData.error);
      if (resData.error === "Session Expired") {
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
    getUserBids();
  }, [authLoading, isLoggedIn]);

  const handleOfferResponse = async (bidId, action) => {
    const response = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/bids/${bidId}/respond`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const res = await response.json();
    if (res.status === "ok") {
      toast.success(action === "accept" ? "Offer accepted! Gig is now in progress." : "Offer declined.");
      getUserBids();
    } else {
      toast.error(res.error);
    }
  };

  const handleSubmitDeliverable = async (gigId) => {
    const res = await Swal.fire({
      title: "Submit Deliverable",
      html: `
        <input id="deliv-url" class="swal2-input" placeholder="Link to PR / Demo / Drive">
        <textarea id="deliv-note" class="swal2-textarea" placeholder="Notes for the client (optional)"></textarea>
      `,
      showCancelButton: true,
      confirmButtonText: "Submit",
      confirmButtonColor: "#4f46e5",
      preConfirm: () => {
        const deliverableUrl = document.getElementById("deliv-url").value;
        const deliverableNote = document.getElementById("deliv-note").value;
        if (!deliverableUrl.trim()) {
          Swal.showValidationMessage("Deliverable URL is required");
          return false;
        }
        return { deliverableUrl, deliverableNote };
      },
    });
    if (!res.isConfirmed) return;

    const response = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/gigs/${gigId}/submit`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(res.value),
    });
    const out = await response.json();
    if (out.status === "ok") {
      toast.success("Deliverable submitted!");
      getUserBids();
    } else {
      toast.error(out.error);
    }
  };

  const handleLeaveReview = async (gigId) => {
    const res = await Swal.fire({
      title: "Rate Client",
      html: `
        <select id="rev-rating" class="swal2-input">
          <option value="5">5 - Excellent</option>
          <option value="4">4 - Good</option>
          <option value="3">3 - Okay</option>
          <option value="2">2 - Poor</option>
          <option value="1">1 - Bad</option>
        </select>
        <textarea id="rev-comment" class="swal2-textarea" placeholder="Share your experience"></textarea>
      `,
      showCancelButton: true,
      confirmButtonText: "Submit Review",
      confirmButtonColor: "#4f46e5",
      preConfirm: () => ({
        rating: Number(document.getElementById("rev-rating").value),
        comment: document.getElementById("rev-comment").value,
      }),
    });
    if (!res.isConfirmed) return;

    const response = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/reviews`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gigId, ...res.value }),
    });
    const out = await response.json();
    if (out.status === "ok") {
      toast.success("Review submitted!");
    } else {
      toast.error(out.error);
    }
  };

  const getBadge = (item) => {
    const status = item.status || (item.assigned ? "accepted" : "pending");
    if (status === "offered") return { text: "Offer Received", cls: "bg-indigo-50 text-indigo-700" };
    if (status === "accepted") {
      if (item.gig?.status === "completed") return { text: "Completed", cls: "bg-emerald-50 text-emerald-700" };
      if (item.gig?.status === "submitted") return { text: "Submitted", cls: "bg-sky-50 text-sky-700" };
      return { text: "In Progress", cls: "bg-emerald-50 text-emerald-700" };
    }
    if (status === "declined") return { text: "Declined", cls: "bg-slate-100 text-slate-600" };
    if (status === "rejected" || item.gig?.status !== "open") return { text: "Rejected", cls: "bg-red-50 text-red-700" };
    return { text: "Pending", cls: "bg-amber-50 text-amber-700" };
  };

  return (
    <div className="min-h-screen bg-[#f8f9ff] flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">My Bids</h1>
            <p className="text-slate-600 text-sm mt-1">
              Track proposals, respond to offers, and submit deliverables.
            </p>
          </div>
          <button
            onClick={() => navigate("/bid")}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition shadow-sm"
          >
            Browse Gigs
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <span className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : data.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <FileText className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-slate-800">No bids placed yet</h3>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              Explore open gigs and submit your first proposal.
            </p>
            <button
              onClick={() => navigate("/bid")}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
            >
              Browse Open Gigs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.map((item) => {
              const badge = getBadge(item);
              return (
                <div
                  key={item._id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h2 className="text-lg font-bold text-slate-900">{item.gig?.title}</h2>
                      <span className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.cls}`}>
                        {badge.text}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mb-3">
                      Client: <span className="font-medium text-slate-700">{item.gig?.postedBy}</span>
                    </p>
                    <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                      {item.gig?.description}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 pt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Gig Budget</span>
                      <span className="font-semibold text-slate-800">₹{item.gig?.budget}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Your Bid</span>
                      <span className="font-semibold text-indigo-600">₹{item.price}</span>
                    </div>
                    <p className="text-xs text-slate-500 pb-2">
                      <span className="font-medium text-slate-700">Pitch:</span> {item.message}
                    </p>

                    {item.status === "offered" && (
                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => handleOfferResponse(item._id, "accept")}
                          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-xl text-xs transition"
                        >
                          Accept Offer
                        </button>
                        <button
                          onClick={() => handleOfferResponse(item._id, "decline")}
                          className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2 rounded-xl text-xs transition"
                        >
                          Decline
                        </button>
                      </div>
                    )}

                    {item.status === "accepted" && item.gig?.status === "in_progress" && (
                      <button
                        onClick={() => handleSubmitDeliverable(item.gig._id)}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-xl text-xs transition"
                      >
                        Submit Deliverable
                      </button>
                    )}

                    {item.status === "accepted" && item.gig?.status === "completed" && (
                      <button
                        onClick={() => handleLeaveReview(item.gig._id)}
                        className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2 rounded-xl text-xs transition"
                      >
                        Leave Client Review
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
