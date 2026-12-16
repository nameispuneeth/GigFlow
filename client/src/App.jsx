import "./index.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Login from "./auth/login";
import Register from "./auth/register";
import HomePage from "./pages/homepage";
import Gig from "./pages/gig";
import MyGigs from "./pages/MyGigs";
import Bid from "./pages/bid";
import MyBids from "./pages/MyBids";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/gig" element={<Gig />} />
        <Route path="/mygigs" element={<MyGigs />} />
        <Route path="/bid" element={<Bid />} />
        <Route path="/mybids" element={<MyBids />} />
      </Routes>
      <ToastContainer position="top-right" />
    </BrowserRouter>
  );
}
