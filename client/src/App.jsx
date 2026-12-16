import "./index.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Login from "./auth/login";
import Register from "./auth/register";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div>GigFlow Home</div>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
      <ToastContainer position="top-right" />
    </BrowserRouter>
  );
}
