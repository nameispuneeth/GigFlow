import { useEffect, useState } from "react";
import { toast } from "react-toastify";

export default function Bid() {
  const [gigs, setGigs] = useState([]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/gigs`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => d.status === "ok" && setGigs(d.gigs));
  }, []);

  const placeBid = async (gigId) => {
    const message = prompt("Enter pitch:");
    const price = prompt("Enter price:");
    if (!message || !price) return;
    const res = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/bids`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ id: gigId, message, price }),
    });
    const data = await res.json();
    if (data.status === "ok") {
      setGigs(gigs.filter((g) => g._id !== gigId));
      toast.success("Bid placed");
    } else toast.error(data.error);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-2xl font-bold mb-6">Open Gigs</h1>
      <div className="space-y-4">
        {gigs.map((g) => (
          <div key={g._id} className="bg-white p-4 rounded border flex justify-between items-center">
            <div>
              <h2 className="font-bold">{g.title}</h2>
              <p className="text-sm text-gray-600">{g.description}</p>
            </div>
            <button onClick={() => placeBid(g._id)} className="bg-black text-white px-4 py-2 rounded">Bid</button>
          </div>
        ))}
      </div>
    </div>
  );
}
