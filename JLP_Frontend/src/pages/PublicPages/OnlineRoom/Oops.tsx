import { t } from "i18next";
import React from "react";
import { useNavigate } from "react-router-dom";

interface OopsProps {
  message?: string;
  redirectPath?: string;
}

const Oops: React.FC<OopsProps> = ({
  redirectPath = "/",
}) => {
  const navigate = useNavigate();

  const handleRedirect = () => {
    navigate(redirectPath);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-center p-5 font-[Poppins]">
      {/* Hình ảnh minh họa */}
      <div className="text-8xl text-red-400 mb-5">⚠️</div>

      {/* Tiêu đề lỗi */}
      <h1 className="text-4xl text-gray-800 mb-2 font-semibold">
        {t("onlineRoom.warning")}
      </h1>

      {/* Thông điệp lỗi */}
      <p className="text-lg text-gray-600 mb-8 max-w-md">
      {t("onlineRoom.message")}
      </p>

      {/* Nút quay lại */}
      <button
        onClick={handleRedirect}
        className="px-6 py-3 text-white bg-blue-500 rounded-full font-bold text-lg shadow-md hover:bg-blue-700 transition duration-300"
      >
        {t("onlineRoom.button")}
      </button>
    </div>
  );
};

export default Oops;
