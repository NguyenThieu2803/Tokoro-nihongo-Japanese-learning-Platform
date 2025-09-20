"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { motion } from "framer-motion"

interface PaginationProps {
    currentPage: number
    totalPages: number
    paginate: (pageNumber: number) => void
    nextPage: () => void
    prevPage: () => void
}

export function Pagination({ currentPage, totalPages, paginate, nextPage, prevPage }: PaginationProps) {
    return (
        <motion.div
            className="flex justify-center items-center mt-8 space-x-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
        >
            <motion.button
                onClick={prevPage}
                disabled={currentPage === 1}
                className={`flex items-center justify-center w-10 h-10 rounded-full ${currentPage === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                whileHover={currentPage !== 1 ? { scale: 1.1 } : {}}
                whileTap={currentPage !== 1 ? { scale: 0.9 } : {}}
            >
                <ChevronLeft className="h-5 w-5" />
            </motion.button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                <motion.button
                    key={number}
                    onClick={() => paginate(number)}
                    className={`flex items-center justify-center w-10 h-10 rounded-full font-medium ${currentPage === number ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                >
                    {number}
                </motion.button>
            ))}

            <motion.button
                onClick={nextPage}
                disabled={currentPage === totalPages}
                className={`flex items-center justify-center w-10 h-10 rounded-full ${currentPage === totalPages
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                whileHover={currentPage !== totalPages ? { scale: 1.1 } : {}}
                whileTap={currentPage !== totalPages ? { scale: 0.9 } : {}}
            >
                <ChevronRight className="h-5 w-5" />
            </motion.button>
        </motion.div>
    )
}

