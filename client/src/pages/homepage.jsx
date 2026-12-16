import React, { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../authContext/AuthProvider";

export default function HomePage() {
  const navigate = useNavigate();
  const { isLoggedIn, authLoading } = useContext(AuthContext);

  useEffect(() => {
    if (!authLoading && !isLoggedIn) navigate("/login");
  }, [authLoading, isLoggedIn, navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-gray-100">
      <h1 className="text-3xl font-bold">Welcome to GigFlow</h1>
      <div className="flex gap-4">
        <button onClick={() => navigate("/gig")} className="bg-black text-white px-5 py-2 rounded">Post a Gig</button>
        <button onClick={() => navigate("/bid")} className="bg-black text-white px-5 py-2 rounded">Browse Gigs</button>
        <button onClick={() => navigate("/mygigs")} className="bg-white border px-5 py-2 rounded">My Gigs</button>
        <button onClick={() => navigate("/mybids")} className="bg-white border px-5 py-2 rounded">My Bids</button>
      </div>
    </div>
  );
}
