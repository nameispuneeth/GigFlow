import { useEffect, useState } from "react";
import { toast } from "react-toastify";

export default function AssignGig({ gig, onBack }) {
  const [bids, setBids] = useState([]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/bids/${gig._id}`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => d.status === "ok" && setBids(d.bids));
  }, [gig._id]);

  const hire = async (bidId) => {
    const res = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/${bidId}/hire`, {
      method: "PATCH",
      credentials: "include",
    });
    const data = await res.json();
    if (data.status === "ok") {
      toast.success("Hired!");
      onBack();
    } else toast.error(data.error);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <button onClick={onBack} className="mb-4 text-sm underline">Back</button>
      <h1 className="text-2xl font-bold mb-4">Bids for {gig.title}</h1>
      <div className="space-y-3">
        {bids.map((b) => (
          <div key={b._id} className="bg-white p-4 rounded border flex justify-between items-center">
            <div>
              <p className="font-semibold">{b.email} — ₹{b.price}</p>
              <p className="text-sm text-gray-600">{b.message}</p>
            </div>
            <button onClick={() => hire(b._id)} className="bg-black text-white px-4 py-1.5 rounded">Hire</button>
          </div>
        ))}
      </div>
    </div>
  );
}
