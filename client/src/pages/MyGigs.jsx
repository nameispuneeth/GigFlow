import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Briefcase, PlusCircle, ExternalLink } from "lucide-react";
import Swal from "sweetalert2";
import AssignGig from "./assigngig";
import { AuthContext } from "../authContext/AuthProvider";
import Navbar from "../components/Navbar";

export default function MyGigs() {
  const { isLoggedIn, setIsLoggedIn, authLoading } = useContext(AuthContext);
  const navigate = useNavigate();
  const [gigs, setgigs] = useState([]);
  const [assignGig, setassignGig] = useState(false);
  const [selected, setselected] = useState("");
  const [dataloading, setdataloading] = useState(false);

  const getUserGigs = async () => {
    setdataloading(true);
    const response = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/getusergigs`, {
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
    getUserGigs();
  }, [authLoading, isLoggedIn]);

  const handleCompleteGig = async (gigId) => {
    const response = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/gigs/${gigId}/complete`, {
      method: "PATCH",
      credentials: "include",
    });
    const data = await response.json();
    if (data.status === "ok") {
      toast.success("Gig marked as completed!");
      getUserGigs();
    } else {
      toast.error(data.error);
    }
  };

  const handleLeaveReview = async (gigId) => {
    const res = await Swal.fire({
      title: "Rate Freelancer",
      html: `
        <select id="rev-rating" class="swal2-input">
          <option value="5">5 - Excellent</option>
          <option value="4">4 - Good</option>
          <option value="3">3 - Okay</option>
          <option value="2">2 - Poor</option>
          <option value="1">1 - Bad</option>
        </select>
        <textarea id="rev-comment" class="swal2-textarea" placeholder="Share your feedback"></textarea>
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

  const statusBadge = (status) => {
    const map = {
      open: "bg-emerald-50 text-emerald-700",
      offered: "bg-amber-50 text-amber-700",
      in_progress: "bg-indigo-50 text-indigo-700",
      submitted: "bg-sky-50 text-sky-700",
      completed: "bg-emerald-100 text-emerald-800",
    };
    return map[status] || "bg-slate-100 text-slate-700";
  };

  if (assignGig) {
    return <AssignGig gig={selected} onBack={() => setassignGig(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#f8f9ff] flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">My Gigs</h1>
            <p className="text-slate-600 text-sm mt-1">
              Manage gigs you have posted, review bids, and approve deliverables.
            </p>
          </div>
          <button
            onClick={() => navigate("/gig")}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            New Gig
          </button>
        </div>

        {dataloading ? (
          <div className="flex justify-center py-20">
            <span className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : gigs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <Briefcase className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-slate-800">No gigs posted yet</h3>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              Post your first gig to start receiving proposals from freelancers.
            </p>
            <button
              onClick={() => navigate("/gig")}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
            >
              Post a Gig
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gigs.map((data) => (
              <div
                key={data._id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h2 className="text-lg font-bold text-slate-900">{data.title}</h2>
                    <span className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${statusBadge(data.status)}`}>
                      {data.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {data.description}
                  </p>
                  <p className="text-sm font-semibold text-slate-800 mb-5">
                    Budget: ₹{data.budget}
                  </p>
                </div>

                {data.status === "open" && (
                  <button
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl text-sm transition"
                    onClick={() => {
                      setassignGig(true);
                      setselected(data);
                    }}
                  >
                    View Bids
                  </button>
                )}

                {data.status === "offered" && (
                  <div className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
                    Offer sent to <span className="font-semibold">{data.offeredTo}</span> (awaiting response)
                  </div>
                )}

                {data.status === "in_progress" && (
                  <div className="text-xs text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-2.5">
                    In progress with <span className="font-semibold">{data.assignedto}</span>
                  </div>
                )}

                {data.status === "submitted" && (
                  <div className="space-y-2.5">
                    <div className="text-xs bg-sky-50 border border-sky-200 rounded-xl p-3 space-y-1">
                      <a
                        href={data.deliverableUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline"
                      >
                        View Deliverable <ExternalLink className="w-3 h-3" />
                      </a>
                      {data.deliverableNote && <p className="text-slate-600">{data.deliverableNote}</p>}
                    </div>
                    <button
                      onClick={() => handleCompleteGig(data._id)}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-xs transition"
                    >
                      Approve & Complete
                    </button>
                  </div>
                )}

                {data.status === "completed" && (
                  <button
                    onClick={() => handleLeaveReview(data._id)}
                    className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2.5 rounded-xl text-xs transition"
                  >
                    Leave Freelancer Review
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
