import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toPng } from "html-to-image";
import { Download, XCircle, Home, CheckCircle, Loader2 } from "lucide-react";
import { getPaymentStatus } from "../../../apis/payment";

const TransactionStatusPage: React.FC = () => {
  const { paymentLinkId } = useParams<{ paymentLinkId: string }>();
  interface PaymentData {
    status: string;
    userName: string;
    updatedAt: string;
    description?: string;
    amount: number;
    orderCode: string;
  }

  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchPaymentStatus = async () => {
      // lấy localStorage key paymentData
      const paymentDataLocal = JSON.parse(
        localStorage.getItem("paymentData") || "{}"
      );
      if (paymentDataLocal) {
        console.log(
          "paymentDataLocal",
          paymentDataLocal.result.data.paymentLinkId
        );
      }
      try {
        const response = await getPaymentStatus(
          paymentLinkId || paymentDataLocal.result.data.paymentLinkId
        );
        console.log("Trạng thái thanh toán:", response);
        localStorage.setItem("paymentData", JSON.stringify(response));
        setPaymentData(response.result);
      } catch (error) {
        console.error("Lỗi khi lấy trạng thái thanh toán:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentStatus();
  }, [paymentLinkId]);

  const handleDownload = async () => {
    if (contentRef.current) {
      const dataUrl = await toPng(contentRef.current);
      const link = document.createElement("a");
      link.download = `transaction-${paymentData?.orderCode}.png`;
      link.href = dataUrl;
      link.click();
    }
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString("vi-VN");
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
        Data loading
      </div>
    );

  const isSuccess = paymentData?.status === "SUCCESS";

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div
          ref={contentRef}
          className="bg-white rounded-lg shadow-lg p-6 mb-6 text-center"
        >
          {isSuccess ? (
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          ) : (
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          )}
          <h2 className="text-2xl font-bold text-gray-900">
            {isSuccess ? "Transaction Success" : "Transaction Failed"}
          </h2>

          <div className="mt-4 text-left space-y-4">
            <p>
              <strong>Holder:</strong>{" "}
              {paymentData?.userName ?? "No data"}
            </p>
            {/*  */}
            <p>
              <strong>Time:</strong> {formatDate(paymentData?.updatedAt || "")}
            </p>
            <p>
              <strong>Content:</strong> {paymentData?.description ?? "No data"}
            </p>
            <p>
              <strong>Amount:</strong>{" "}
              <span className="text-red-600">
                {formatAmount(paymentData?.amount ?? 0)}
              </span>
            </p>
            <p>
              <strong>Oder code:</strong>{" "}
              <span className="font-mono">{paymentData?.orderCode}</span>
            </p>
          </div>
        </div>

        <div className="flex space-x-4">
          <button
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center px-4 py-2 bg-indigo-600 text-white rounded-md shadow-sm hover:bg-indigo-700"
          >
            <Download className="w-5 h-5 mr-2" />
            Download Bill
          </button>
          <button
            onClick={() => navigate("/learner/class-rooms")}
            className="flex-1 flex items-center justify-center px-4 py-2 bg-white border rounded-md shadow-sm hover:bg-gray-50"
          >
            <Home className="w-5 h-5 mr-2" />
            My Course
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransactionStatusPage;
