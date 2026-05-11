import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/public/navbar";
import Footer from "../components/public/footer";

export default function PublicLayout() {
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className={`flex-grow ${!isHome ? "pt-24 md:pt-32" : ""}`}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
