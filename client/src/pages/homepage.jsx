import React, { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FilePlus, HandCoins, Briefcase, FileText, ArrowRight } from "lucide-react";
import { toast } from "react-toastify";
import { AuthContext } from "../authContext/AuthProvider";
import Navbar from "../components/Navbar";

const HomePage = () => {
  const navigate = useNavigate();
  const { isLoggedIn, authLoading } = useContext(AuthContext);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) {
      toast.error("Login Required");
      navigate("/login");
    }
  }, [authLoading, isLoggedIn, navigate]);

  const cards = [
    {
      title: "Create a New Gig",
      description:
        "Post a new freelance gig with clear requirements and budget to attract the right talent.",
      icon: <FilePlus className="w-7 h-7 text-indigo-600" />,
      navigateTo: "/gig",
      cta: "Post a Gig",
    },
    {
      title: "Browse & Bid on Gigs",
      description:
        "Explore open gigs, place competitive bids, and win projects that match your skills.",
      icon: <HandCoins className="w-7 h-7 text-emerald-600" />,
      navigateTo: "/bid",
      cta: "Explore Gigs",
    },
    {
      title: "Manage My Gigs",
      description:
        "Review incoming proposals on gigs you posted and hire the best candidate in one click.",
      icon: <Briefcase className="w-7 h-7 text-amber-600" />,
      navigateTo: "/mygigs",
      cta: "View My Gigs",
    },
    {
      title: "Track My Bids",
      description:
        "Check the live status of every bid you submitted—Pending, Hired, or Rejected.",
      icon: <FileText className="w-7 h-7 text-sky-600" />,
      navigateTo: "/mybids",
      cta: "View My Bids",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9ff] flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-12">
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#0f1530]">
            Welcome back!
          </h1>
          <p className="text-[#5b6178] mt-2">
            What would you like to do today?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cards.map((card) => (
            <div
              key={card.title}
              onClick={() => navigate(card.navigateTo)}
              className="group bg-white p-7 rounded-3xl border border-[#e1e5f6] shadow-sm hover:shadow-md hover:border-[#3050e0]/40 transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#eef1ff] flex items-center justify-center mb-5">
                  {card.icon}
                </div>
                <h2 className="text-xl font-semibold text-[#0f1530] mb-2">
                  {card.title}
                </h2>
                <p className="text-sm text-[#5b6178] leading-relaxed mb-6">
                  {card.description}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3050e0] group-hover:gap-2.5 transition-all">
                {card.cta}
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default HomePage;
