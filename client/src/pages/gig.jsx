import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "../authContext/AuthProvider";

export default function Gig() {
  const { isLoggedIn } = useContext(AuthContext);
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [budget, setBudget] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) return navigate("/login");
    const res = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/gigs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ title, desc, budget }),
    });
    const data = await res.json();
    if (data.status === "ok") {
      toast.success("Gig posted");
      navigate("/mygigs");
    } else toast.error(data.error || "Error");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={handleSubmit} className="w-full max-w-md bg-white p-6 rounded border space-y-4">
        <h1 className="text-2xl font-bold">Post Gig</h1>
        <input type="text" placeholder="Title" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 border rounded" />
        <textarea placeholder="Description" required value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full px-3 py-2 border rounded" />
        <input type="number" placeholder="Budget" required value={budget} onChange={(e) => setBudget(e.target.value)} className="w-full px-3 py-2 border rounded" />
        <button className="w-full bg-black text-white py-2 rounded">Post Gig</button>
      </form>
    </div>
  );
}
