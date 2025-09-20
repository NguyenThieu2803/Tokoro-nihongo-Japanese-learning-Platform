import { useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

export function DashboardHeader() {
  const location = useLocation();
  const formatPathName = (pathname: string) => {
    const parts = pathname.substring(1).split("/");

    if (parts.length < 2) return "Dashboard";
    const formattedParts = parts.map((part) =>
      part
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
    );
    const currentPage = formattedParts[formattedParts.length - 1];

    return currentPage;
  };

  const getParentPath = (pathname: string) => {
    const parts = pathname.substring(1).split("/");
    if (parts.length < 2) return "Dashboard";

    return parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center py-5 px-8 border-b  border-gray-100 bg-white shadow-sm"
    >
      <div className="flex h-6 items-center">
        <div className="w-1.5 h-8 bg-gradient-to-b from-indigo-500 to-indigo-700 rounded-full mr-4"></div>
        <div className="flex items-center">
          <span className="text-gray-500 font-medium">
            {getParentPath(location.pathname)}
          </span>
          <ChevronRight className="h-4 w-4 mx-2 text-gray-400" />
          <motion.h1
            key={location.pathname}
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            className=" font-bold bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent"
          >
            {formatPathName(location.pathname)}
          </motion.h1>
        </div>
      </div>
    </motion.div>
  );
}
