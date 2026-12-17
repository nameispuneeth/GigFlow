import { useEffect, useRef, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "../authContext/AuthProvider";

export default function GoogleSignInButton() {
  const buttonRef = useRef(null);
  const navigate = useNavigate();
  const { setIsLoggedIn } = useContext(AuthContext);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || !window.google?.accounts?.id || !buttonRef.current) return;

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        try {
          const res = await fetch(
            `${import.meta.env.VITE_APP_API_BACKEND_URL}/api/auth/google`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ credential: response.credential }),
            }
          );
          const data = await res.json();
          if (data.status === "ok") {
            setIsLoggedIn(true);
            toast.success("Signed in with Google");
            navigate("/dashboard");
          } else {
            toast.error(data.error || "Google login failed");
          }
        } catch (err) {
          toast.error("Google login failed");
        }
      },
    });

    window.google.accounts.id.renderButton(buttonRef.current, {
      theme: "outline",
      size: "large",
      width: "100%",
      text: "continue_with",
      shape: "pill",
    });
  }, [navigate, setIsLoggedIn]);

  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="relative flex items-center justify-center">
        <div className="border-t border-slate-200 w-full" />
        <span className="bg-white px-3 text-xs text-slate-400 uppercase">or</span>
        <div className="border-t border-slate-200 w-full" />
      </div>
      <div ref={buttonRef} className="flex justify-center" />
    </div>
  );
}
