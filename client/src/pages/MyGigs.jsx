import { useEffect, useState } from "react";
import AssignGig from "./assigngig";

export default function MyGigs() {
  const [gigs, setGigs] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/getusergigs`, { credentials: "include" })
      .then((r) => r.json())
      .then((d) => d.status === "ok" && setGigs(d.gigs));
  }, []);

  if (selected) return <AssignGig gig={selected} onBack={() => setSelected(null)} />;

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-2xl font-bold mb-6">My Gigs</h1>
      <div className="space-y-4">
        {gigs.map((g) => (
          <div key={g._id} className="bg-white p-4 rounded border flex justify-between items-center">
            <div>
              <h2 className="font-bold">{g.title}</h2>
              <p className="text-sm text-gray-600">{g.description}</p>
              <p className="text-sm font-semibold mt-2">₹{g.budget} • {g.status}</p>
            </div>
            {g.status === "open" && (
              <button onClick={() => setSelected(g)} className="bg-black text-white px-4 py-2 rounded">View Bids</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
