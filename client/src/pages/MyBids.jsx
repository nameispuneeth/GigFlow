import { useEffect, useState } from "react";

export default function MyBids() {
  const [bids, setBids] = useState([]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/getuserbids`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => d.status === "ok" && setBids(d.bids));
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-2xl font-bold mb-6">My Bids</h1>
      <div className="space-y-4">
        {bids.map((b) => (
          <div key={b._id} className="bg-white p-4 rounded border">
            <h2 className="font-bold">{b.gig?.title}</h2>
            <p className="text-sm">Your Bid: ₹{b.price} • {b.assigned ? "Hired" : "Pending"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
