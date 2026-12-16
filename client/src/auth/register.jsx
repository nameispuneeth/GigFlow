import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (data.status === "ok") {
      toast.success("Registered Successfully");
      navigate("/login");
    } else toast.error(data.error);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white p-6 rounded-xl border space-y-4">
        <h1 className="text-2xl font-bold text-center">Register</h1>
        <input type="text" placeholder="Name" required className="w-full px-3 py-2 border rounded" onChange={(e) => setName(e.target.value)} />
        <input type="email" placeholder="Email" required className="w-full px-3 py-2 border rounded" onChange={(e) => setEmail(e.target.value)} />
        <input type="password" placeholder="Password" required className="w-full px-3 py-2 border rounded" onChange={(e) => setPassword(e.target.value)} />
        <button className="w-full bg-black text-white py-2 rounded">Register</button>
        <p className="text-sm text-center">Have an account? <Link to="/login" className="text-blue-600">Login</Link></p>
      </form>
    </div>
  );
}
