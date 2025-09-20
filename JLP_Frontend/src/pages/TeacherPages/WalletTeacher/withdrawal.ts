// types/withdrawal.ts
export interface WithdrawalRequest {
    accountHolder: string;
    accountNumber: string;
    amount: number;
    bankCode: string;
    description: string;
  }
  
  export interface WithdrawalResponse {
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
  
  export interface WithdrawalFormData {
    accountName: string;
    accountNumber: string;
    bankCode: string;
    amount: number;
    description: string;
  }