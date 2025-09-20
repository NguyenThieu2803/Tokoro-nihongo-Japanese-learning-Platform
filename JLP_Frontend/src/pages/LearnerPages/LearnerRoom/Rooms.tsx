// LearnerRooms.tsx
import { Outlet } from "react-router-dom";
import { ToastContainer } from "react-toastify";

export default function LearnerRooms() {
  return (
    <div className="container mx-auto p-4">
      <ToastContainer/>
      <Outlet />
    </div>
  );
}