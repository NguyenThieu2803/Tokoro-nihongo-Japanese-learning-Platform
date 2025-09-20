import { apiService } from "./api-config"

// Interfaces for the API requests
interface WithdrawalRequest {
    accountHolder: string;
    accountNumber: string;
    amount: number;
    bankCode: string;
    description: string;
}

// Interfaces for the API responses
interface WithdrawalResponse {
    success: boolean;
    message: string;
    result: {
        withdrawalRequestId: string;
        userId: string;
        nameUser: string;
        accountHolder: string;
        accountNumber: string;
        bankCode: string;
        amount: number;
        withdrawalType: string | null;
        description: string;
        status: string;
        role: string;
        createdAt: string;
        updatedAt: string;
    };
}

interface CreateQRRequest {
    courseName: string;
    courseId: string;
}

interface UpdatePercent {
    percentage: number;
    role: string;
    description: string;
}

// Get all transactions
export const getAllTransactions = async () => {
    const response = await apiService.get("/payment/transactions")
    return response.data;
}

// get All withdrawal-requests
export const getAllWithdrawalRequests = async () => {
    const response = await apiService.get("/payment/withdrawal-requests")
    return response.data;
}

// create QR code for request payment admin
export const generatePaymentQR = async (bankCode: string, accountNumber: string, amount: number) => {
    try {
        const response = await apiService.get(
            `/generate-qr?bankCode=${bankCode}&accountNumber=${accountNumber}&amount=${amount}`
        );
        return response.data;
    } catch (error) {
        console.error("Error generating QR code:", error);
        throw error;
    }
};

// Admin approve withdrawal request
export const approveWithdrawalRequest = async (withdrawalRequestId: string, UserId: string) => {
    try {
        const response = await apiService.post(`/payment/approve`, null, {
            params: {
                withdrawalRequestId,
                UserId
            }
        })
        return response.data;
    } catch (error) {
        console.error("Error:", error);
        throw error;
    }
}

// Admin reject withdrawal request
export const rejectWithdrawalRequest = async (withdrawalRequestId: string, UserId: string) => {
    try {
        const response = await apiService.post(`/payment/reject`, null, {
            params: {
                withdrawalRequestId,
                UserId
            }
        })
        return response.data;
    } catch (error) {
        console.error("Error:", error);
        throw error;
    }
}

// Teacher update status room
export const updateStatusRoom = async () => {
    try {
        const response = await apiService.get("/payment/update-status-room")
        console.log("Update status room responxse:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error:", error);
        throw error;
    }
}

// Teacher get balance
export const getBalance = async () => {
    try {
        const response = await apiService.get("/payment/balance")
        console.log("Balance response:", response.data.result);
        return response.data.result;
    } catch (error) {
        console.error("Error:", error);
        throw error;
    }
}

// Teacher get all transactions history
export const getAllTransactionsHistory = async () => {
    try {
        const response = await apiService.get("/payment/history-transactions-teacher")
        // console.log("TEACHER response:", response.data.result);
        return response.data;
    } catch (error) {
        console.error("Error:", error);
        throw error;
    }
}
// Teacher get all transactions history learner
export const getAllTransactionsHistoryLearner = async () => {
    try {
        const response = await apiService.get("/payment/history-transactions-learner")
        console.log("Balance response:", response.data.result);
        return response.data;
    } catch (error) {
        console.error("Error:", error);
        throw error;
    }
}
// Teacher request withdrawal
export const requestWithdrawal = async (data: WithdrawalRequest): Promise<WithdrawalResponse> => {
    try {
        const response = await apiService.post("/payment/request", data);
        return response.data;
    } catch (error) {
        console.error("Error:", error);
        throw error;
    }
};

// create qr to request payment
export const createQRToRequestPayment = async (data: CreateQRRequest) => {
    try {
        const response = await apiService.post("/payment/create-payment-link", data);
        localStorage.setItem("paymentData", JSON.stringify(response.data));
        return response.data;
    } catch (error: any) {
        // Nếu API trả về lỗi với response JSON
        if (error.response && error.response.data) {
            return error.response.data;
        }
    }
};


// get payment status
export const getPaymentStatus = async (paymentLinkId: string) => {
    try {
        const response = await apiService.get(`/payment/check-payment-status?paymentLinkId=${paymentLinkId}`)
        return response.data
    } catch (error) {
        console.error("Error:", error)
        throw error
    }
}

// get All percentage commission
export const getAllPercentageCommission = async () => {
    try {
        const response = await apiService.get("/payment/withdrawal-percentage")
        return response.data
    } catch (error) {
        console.error("Error:", error)
        throw error
    }
}

// update percentage commission
export const updatePercentageCommission = async (data: UpdatePercent) => {
    try {
        const response = await apiService.post(
            `/payment/update-percentage?role=${data.role}&percentage=${data.percentage}&description=${encodeURIComponent(data.description)}`
        );
        return response.data;
    } catch (error) {
        console.error("Error:", error);
        throw error;
    }
};


export default { getAllTransactions, getAllWithdrawalRequests, generatePaymentQR, approveWithdrawalRequest, rejectWithdrawalRequest, getBalance, getAllTransactionsHistory, requestWithdrawal }