import type React from "react";
import { NavLink } from "react-router-dom";
import {
  PieChartIcon,
  Users,
  ShoppingCart,
  WalletCards,
  ScanBarcode,
  Sun,
  LogOut,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../../context/AppContext";
import { motion } from "framer-motion";

interface NavItemProps {
  to: string;
  icon: React.ElementType;
  label: string;
}

const NavItem = ({ to, icon: Icon, label }: NavItemProps) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `w-full flex items-center gap-2 p-2 rounded-lg transition-all duration-300 ${
          isActive
            ? "bg-indigo-500/20 text-indigo-100 font-semibold shadow-md"
            : "text-gray-300 hover:bg-white/5"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <div
            className={`${
              isActive ? "bg-indigo-500/30" : "bg-white/5"
            } p-1.5 rounded-lg flex items-center justify-center`}
          >
            <Icon className="h-4 w-4 text-indigo-200" />
          </div>
          <span className="whitespace-nowrap text-sm">{label}</span>
          {isActive && (
            <motion.div
              layoutId="active-indicator"
              transition={{ type: "spring", bounce: 0.2 }}
              className="ml-auto w-1 h-5 bg-indigo-400 rounded-full"
            />
          )}
        </>
      )}
    </NavLink>
  );
};

export function DashboardSidebar() {
  const { user, logout } = useAuth();

  const navItems = [
    { to: "/admin/dashboard", icon: PieChartIcon, label: "Statistical" },
    {
      to: "/admin/learner-management",
      icon: Users,
      label: "Learner Management",
    },
    {
      to: "/admin/history-course",
      icon: ShoppingCart,
      label: "History Buy Course",
    },
    {
      to: "/admin/teacher-management",
      icon: Users,
      label: "Teacher Management",
    },
    {
      to: "/admin/payment-management",
      icon: WalletCards,
      label: "All Transactions",
    },
    {
      to: "/admin/request-payment-management",
      icon: ScanBarcode,
      label: "Request Withdrawal",
    },
    { to: "/admin/holiday-management", icon: Sun, label: "Holiday Management" },
  ];

  return (
    <div className="w-65 h-full bg-gradient-to-b from-black via-gray-900 to-black text-white flex flex-col shadow-xl overflow-hidden relative">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute top-1/3 -left-24 w-48 h-48 bg-indigo-400 rounded-full opacity-10 blur-3xl"></div>
      </div>

      {/* Admin info at the top */}
      <div className="relative p-3 flex items-center gap-3 border-b border-white/10">
        <div className="bg-indigo-400/80 h-8 w-8 rounded-full flex items-center justify-center text-white font-bold">
          {user?.avatar || user?.fullName?.charAt(0) || "AD"}
        </div>
        <div className="flex flex-col">
          <div className="font-semibold text-white text-sm">
            {user?.fullName || "null null"}
          </div>
          <div className="text-xs text-indigo-200">Administrator</div>
        </div>
        <Sparkles className="absolute right-3 top-3 h-4 w-4 text-indigo-300 opacity-50" />
      </div>

      <div className="relative p-2 z-10 overflow-y-auto flex-1">
        <div className="text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-2 pl-2 flex items-center">
          <div className="w-1 h-4 bg-indigo-400 rounded-full mr-2"></div>
          Main Navigation
        </div>
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => (
            <NavItem
              key={item.to}
              to={item.to}
              icon={item.icon}
              label={item.label}
            />
          ))}
        </nav>
      </div>

      {/* Logout button at the bottom */}
      <div className="relative p-2 border-t border-white/10 z-10">
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 p-2 rounded-lg text-gray-300 bg-white/5 hover:bg-indigo-500/20 transition-colors"
        >
          <div className="bg-white/5 p-1.5 rounded-lg flex items-center justify-center">
            <LogOut className="h-4 w-4 text-indigo-200" />
          </div>
          <span className="text-sm">Logout</span>
        </button>
      </div>
    </div>
  );
}
