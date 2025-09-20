import React, { ReactNode } from "react";

interface AvatarProps {
  src?: string;
  alt?: string;
  fallback?: string; // Fallback text khi không có ảnh
  className?: string;
  children?: ReactNode; // Để thêm bất kỳ content nào như chữ cái đầu tiên của tên
}

export const Avatar: React.FC<AvatarProps> = ({ src, alt, className = "", children }) => {
  return (
    <div
      className={`relative w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center ${className}`}
    >
      {src ? (
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      ) : (
        <AvatarFallback>{children}</AvatarFallback> // Hiển thị chữ cái hoặc fallback
      )}
    </div>
  );
};

export const AvatarImage: React.FC<{
  src: string;
  alt?: string;
  className?: string;
}> = ({ src, alt, className }) => (
  <img src={src} alt={alt} className={`w-full h-full object-cover ${className}`} />
);

export const AvatarFallback: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
  <div className={`text-gray-500 text-sm font-medium ${className}`}>
    {children}
  </div>
);
