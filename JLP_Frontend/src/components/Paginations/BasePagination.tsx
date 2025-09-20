import { Button } from "../ui/button";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

interface BasePaginationProps {
  currentPage: number;
  totalPages: number;
  onNextPage: () => void;
  onPreviousPage: () => void;
  onPageChange: (page: number) => void; // Thêm prop để chọn trang cụ thể
}

export function BasePagination({
  currentPage,
  totalPages,
  onNextPage,
  onPreviousPage,
  onPageChange,
}: BasePaginationProps) {
  if (totalPages <= 1) return null;

  // Hàm tạo mảng các trang để hiển thị
  const getPageNumbers = () => {
    const maxVisiblePages = 5; // Số trang tối đa hiển thị trước khi dùng dấu ...
    const pages: (number | string)[] = [];

    if (totalPages <= maxVisiblePages) {
      // Nếu tổng số trang ít hơn hoặc bằng maxVisiblePages, hiển thị tất cả
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Logic hiển thị khi có nhiều trang
      const leftBound = Math.max(1, currentPage - 2);
      const rightBound = Math.min(totalPages, currentPage + 2);

      // Luôn hiển thị trang 1
      pages.push(1);

      // Thêm dấu ... nếu trang 2 không liền kề với leftBound
      if (leftBound > 2) {
        pages.push("...");
      }

      // Hiển thị các trang xung quanh currentPage
      for (let i = Math.max(2, leftBound); i <= Math.min(totalPages - 1, rightBound); i++) {
        pages.push(i);
      }

      // Thêm dấu ... nếu rightBound không liền kề với totalPages
      if (rightBound < totalPages - 1) {
        pages.push("...");
      }

      // Luôn hiển thị trang cuối
      if (totalPages > 1) {
        pages.push(totalPages);
      }
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="flex items-center justify-between mt-4">
      {/* Thông tin trang hiện tại */}
      <div className="text-sm text-muted-foreground">
        Page {currentPage} of {totalPages} ({(currentPage - 1) * 10 + 1} - {Math.min(currentPage * 10, totalPages * 10)} items)
      </div>

      {/* Các nút điều hướng */}
      <div className="flex items-center space-x-2">
        {/* Nút về trang đầu */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className="hover:bg-gray-100 transition-colors"
        >
          <ChevronsLeft className="h-4 w-4" />
          <span className="sr-only">First Page</span>
        </Button>

        {/* Nút lùi */}
        <Button
          variant="outline"
          size="sm"
          onClick={onPreviousPage}
          disabled={currentPage === 1}
          className="hover:bg-gray-100 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="sr-only">Previous Page</span>
        </Button>

        {/* Các nút số trang */}
        {pageNumbers.map((page, index) =>
          typeof page === "number" ? (
            <Button
              key={index}
              variant={currentPage === page ? "default" : "outline"}
              size="sm"
              onClick={() => onPageChange(page)}
              className={`w-8 h-8 p-0 ${
                currentPage === page
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "hover:bg-gray-100"
              } transition-colors`}
            >
              {page}
            </Button>
          ) : (
            <span key={index} className="text-gray-500 text-sm px-1">
              ...
            </span>
          )
        )}

        {/* Nút tiến */}
        <Button
          variant="outline"
          size="sm"
          onClick={onNextPage}
          disabled={currentPage === totalPages}
          className="hover:bg-gray-100 transition-colors"
        >
          <ChevronRight className="h-4 w-4" />
          <span className="sr-only">Next Page</span>
        </Button>

        {/* Nút tới trang cuối */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          className="hover:bg-gray-100 transition-colors"
        >
          <ChevronsRight className="h-4 w-4" />
          <span className="sr-only">Last Page</span>
        </Button>
      </div>
    </div>
  );
}