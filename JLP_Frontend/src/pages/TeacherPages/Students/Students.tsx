import { Outlet } from "react-router-dom";

export default function Students() {
  return (
    <div className="w-full h-[100vh] pl-4">
      <Outlet />
    </div>
  );
}
