import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Eye, EyeOff } from "lucide-react";
import { AuthContext } from "../authContext/AuthProvider";
import GoogleSignInButton from "../components/GoogleSignInButton";

export default function Login() {
  const { setIsLoggedIn } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch(`${import.meta.env.VITE_APP_API_BACKEND_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (data.status === "ok") {
      setIsLoggedIn(true);
      toast.success("Login Successful");
      navigate("/");
    } else toast.error(data.error);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white p-6 rounded-xl border space-y-4">
        <h1 className="text-2xl font-bold text-center">Login</h1>
        <input type="email" placeholder="Email" required className="w-full px-3 py-2 border rounded" onChange={(e) => setEmail(e.target.value)} />
        <div className="relative">
          <input type={showPassword ? "text" : "password"} placeholder="Password" required className="w-full px-3 py-2 pr-10 border rounded" onChange={(e) => setPassword(e.target.value)} />
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <button className="w-full bg-black text-white py-2 rounded">Login</button>
        <GoogleSignInButton />
        <p className="text-sm text-center">No account? <Link to="/register" className="text-blue-600">Sign up</Link></p>
      </form>
    </div>
  );
}
