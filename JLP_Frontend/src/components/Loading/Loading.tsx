
import { motion } from "framer-motion";

export function LoadingOverlay() {
    return (
        <motion.div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
        >
            <div className="bg-white p-6 rounded-lg shadow-xl flex flex-col items-center gap-4">
                <motion.div
                    className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                <p className="text-gray-700 font-medium">Loading...</p>
            </div>
        </motion.div>
    );
}