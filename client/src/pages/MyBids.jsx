import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, X, Star } from "lucide-react";
import { AuthContext } from "../authContext/AuthProvider";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";

export default function MyBids() {
  const { isLoggedIn, setIsLoggedIn, authLoading } = useContext(AuthContext);
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setloading] = useState(false);

  const [deliverModalGigId, setDeliverModalGigId] = useState(null);
  const [deliverableUrl, setDeliverableUrl] = useState("");
  const [deliverableNote, setDeliverableNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [reviewModalGigId, setReviewModalGigId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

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

  const handleSubmitDeliverable = async (e) => {
    e.preventDefault();
    if (!deliverableUrl.trim()) {
      toast.error("Deliverable URL is required");
      return;
    }
    setSubmitting(true);
    const response = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/gigs/${deliverModalGigId}/submit`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deliverableUrl: deliverableUrl.trim(), deliverableNote: deliverableNote.trim() }),
    });
    const out = await response.json();
    setSubmitting(false);
    if (out.status === "ok") {
      toast.success("Deliverable submitted!");
      setDeliverModalGigId(null);
      setDeliverableUrl("");
      setDeliverableNote("");
      getUserBids();
    } else {
      toast.error(out.error);
    }
  };

  const handleLeaveReview = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const response = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/reviews`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gigId: reviewModalGigId, rating: Number(rating), comment: comment.trim() }),
    });
    const out = await response.json();
    setSubmitting(false);
    if (out.status === "ok") {
      toast.success("Review submitted!");
      setReviewModalGigId(null);
      setRating(5);
      setComment("");
    } else {
      toast.error(out.error);
    }
  };

  const getBadge = (item) => {
    const status = item.status || (item.assigned ? "accepted" : "pending");
    if (status === "offered") return { text: "Offer Received", cls: "bg-[#eef1ff] text-[#3050e0]" };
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
            <h1 className="text-3xl font-bold text-[#0f1530]">My Bids</h1>
            <p className="text-[#5b6178] text-sm mt-1">
              Track proposals, respond to offers, and submit deliverables.
            </p>
          </div>
          <button
            onClick={() => navigate("/bid")}
            className="bg-[#3050e0] hover:bg-[#2541c4] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition shadow-sm"
          >
            Browse Gigs
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <span className="w-10 h-10 border-4 border-[#3050e0] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : data.length === 0 ? (
          <div className="bg-white border border-[#e1e5f6] rounded-3xl p-12 text-center">
            <FileText className="w-10 h-10 text-[#5b6178] mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-[#0f1530]">No bids placed yet</h3>
            <p className="text-sm text-[#5b6178] mt-1 mb-5">
              Explore open gigs and submit your first proposal.
            </p>
            <button
              onClick={() => navigate("/bid")}
              className="bg-[#3050e0] hover:bg-[#2541c4] text-white text-sm font-semibold px-5 py-2.5 rounded-full transition"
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
                  className="bg-white rounded-3xl border border-[#e1e5f6] p-6 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h2 className="text-lg font-bold text-[#0f1530]">{item.gig?.title}</h2>
                      <span className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.cls}`}>
                        {badge.text}
                      </span>
                    </div>
                    <p className="text-xs text-[#5b6178] mb-3">
                      Client: <span className="font-medium text-[#0f1530]">{item.gig?.postedBy}</span>
                    </p>
                    <p className="text-sm text-[#5b6178] mb-4 leading-relaxed">
                      {item.gig?.description}
                    </p>
                  </div>

                  <div className="border-t border-[#e1e5f6] pt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#5b6178]">Gig Budget</span>
                      <span className="font-semibold text-[#0f1530]">₹{item.gig?.budget}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5b6178]">Your Bid</span>
                      <span className="font-semibold text-[#3050e0]">₹{item.price}</span>
                    </div>
                    <p className="text-xs text-[#5b6178] pb-2">
                      <span className="font-medium text-[#0f1530]">Pitch:</span> {item.message}
                    </p>

                    {item.status === "offered" && (
                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => handleOfferResponse(item._id, "accept")}
                          className="flex-1 bg-[#3050e0] hover:bg-[#2541c4] text-white font-semibold py-2 rounded-full text-xs transition"
                        >
                          Accept Offer
                        </button>
                        <button
                          onClick={() => handleOfferResponse(item._id, "decline")}
                          className="flex-1 bg-[#eef1ff] hover:bg-slate-200 text-[#0f1530] font-semibold py-2 rounded-full text-xs transition"
                        >
                          Decline
                        </button>
                      </div>
                    )}

                    {item.status === "accepted" && item.gig?.status === "in_progress" && (
                      <button
                        onClick={() => {
                          setDeliverModalGigId(item.gig._id);
                          setDeliverableUrl("");
                          setDeliverableNote("");
                        }}
                        className="w-full bg-[#3050e0] hover:bg-[#2541c4] text-white font-semibold py-2.5 rounded-full text-xs transition"
                      >
                        Submit Deliverable
                      </button>
                    )}

                    {item.status === "accepted" && item.gig?.status === "completed" && (
                      <button
                        onClick={() => {
                          setReviewModalGigId(item.gig._id);
                          setRating(5);
                          setComment("");
                        }}
                        className="w-full bg-[#ffd24a] hover:bg-amber-400 text-[#3a2b00] font-semibold py-2.5 rounded-full text-xs transition"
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

      {deliverModalGigId && (
        <div className="fixed inset-0 z-50 bg-[#0f1530]/40 backdrop-blur-sm flex items-center justify-center px-4">
          <form
            onSubmit={handleSubmitDeliverable}
            className="w-full max-w-md bg-white rounded-3xl border border-[#e1e5f6] p-7 shadow-xl space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-[#0f1530]">Submit Deliverable</h2>
                <p className="text-xs text-[#5b6178] mt-1">
                  Share your PR, demo, or Drive link for client approval.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeliverModalGigId(null)}
                className="p-1.5 rounded-full text-[#5b6178] hover:bg-[#eef1ff] hover:text-[#0f1530] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0f1530] mb-1.5">
                Deliverable URL
              </label>
              <input
                type="url"
                required
                value={deliverableUrl}
                onChange={(e) => setDeliverableUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full px-3.5 py-2.5 border border-[#e1e5f6] rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3050e0]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0f1530] mb-1.5">
                Notes (optional)
              </label>
              <textarea
                rows={3}
                value={deliverableNote}
                onChange={(e) => setDeliverableNote(e.target.value)}
                placeholder="Any notes or instructions for the client..."
                className="w-full px-3.5 py-2.5 border border-[#e1e5f6] rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3050e0]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setDeliverModalGigId(null)}
                className="px-5 py-2.5 rounded-full text-sm font-medium text-[#5b6178] hover:bg-[#eef1ff] transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#3050e0] hover:bg-[#2541c4] disabled:opacity-60 text-white text-sm font-semibold px-6 py-2.5 rounded-full transition"
              >
                {submitting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </form>
        </div>
      )}

      {reviewModalGigId && (
        <div className="fixed inset-0 z-50 bg-[#0f1530]/40 backdrop-blur-sm flex items-center justify-center px-4">
          <form
            onSubmit={handleLeaveReview}
            className="w-full max-w-md bg-white rounded-3xl border border-[#e1e5f6] p-7 shadow-xl space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-[#0f1530]">Rate Client</h2>
                <p className="text-xs text-[#5b6178] mt-1">
                  Your review helps build split reputation on GigFlow.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewModalGigId(null)}
                className="p-1.5 rounded-full text-[#5b6178] hover:bg-[#eef1ff] hover:text-[#0f1530] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0f1530] mb-2">
                Rating
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`p-2 rounded-full transition ${
                      star <= rating
                        ? "bg-[#ffd24a]/30 text-amber-500"
                        : "bg-[#f8f9ff] text-slate-300"
                    }`}
                  >
                    <Star className="w-5 h-5 fill-current" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0f1530] mb-1.5">
                Comment
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience working with this client..."
                className="w-full px-3.5 py-2.5 border border-[#e1e5f6] rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3050e0]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setReviewModalGigId(null)}
                className="px-5 py-2.5 rounded-full text-sm font-medium text-[#5b6178] hover:bg-[#eef1ff] transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#3050e0] hover:bg-[#2541c4] disabled:opacity-60 text-white text-sm font-semibold px-6 py-2.5 rounded-full transition"
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
