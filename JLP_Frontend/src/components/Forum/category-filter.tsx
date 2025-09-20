import { motion } from "framer-motion";

interface CategoryFilterProps {
    categories: { id: number; name: string; description: string }[];
    selectedCategory: string | null;
    setSelectedCategory: (category: string) => void;
}

export function CategoryFilter({ categories, selectedCategory, setSelectedCategory }: CategoryFilterProps) {
    return (
        <div className="mb-6">
            <div className="flex gap-2 overflow-x-auto pb-2">
                {categories.map((category) => (
                    <motion.button
                        key={category.id} // Sử dụng id làm key duy nhất
                        onClick={() => setSelectedCategory(category.name)} // Giữ nguyên name, không chuyển thành "All"
                        className={`px-4 py-1 rounded-full text-sm font-medium transition-colors duration-200 ${selectedCategory === category.name ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                            }`}
                        whileHover={{ scale: 1.05 }} // Hiệu ứng hover
                        whileTap={{ scale: 0.95 }} // Hiệu ứng khi click
                    >
                        {category.name}
                    </motion.button>
                ))}
            </div>
        </div>
    );
}