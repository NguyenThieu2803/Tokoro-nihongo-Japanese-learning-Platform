package com.jlp_backend.controller;

import com.jlp_backend.dto.request.CreatePaymentRequest;
import com.jlp_backend.dto.request.RoomRequest;
import com.jlp_backend.dto.request.WithdrawalRequestDTO;
import com.jlp_backend.dto.response.*;
import com.jlp_backend.entity.Transaction;
import com.jlp_backend.repository.TransactionRepository;
import com.jlp_backend.service.PayOSService;
import com.jlp_backend.service.RoomService;
import com.jlp_backend.service.WalletService;
import com.jlp_backend.service.WithdrawalPercentageService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final PayOSService payOSService;
    private final TransactionRepository transactionRepository;
    private final RoomService roomService;
    private final WalletService walletService;
    private final WithdrawalPercentageService withdrawalPercentageService;

    //create qr link
    @PostMapping("/create-payment-link")
    public ResponseEntity<ApiResponse<PayOSResponse>> createPaymentLink(
            @RequestBody CreatePaymentRequest request, HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");

        PayOSResponse response = payOSService.createPaymentLink(userId, request.getCourseId());
        return ResponseEntity.ok(new ApiResponse<>(true, "Payment link created successfully", response));
    }

    // check payment status
    @GetMapping("/check-payment-status")
    public ResponseEntity<ApiResponse<TransactionResponse>> checkPaymentStatus(@RequestParam String paymentLinkId, HttpServletRequest httpServletRequest) {
        Transaction transaction = transactionRepository.findByPaymentLinkId(paymentLinkId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));
        payOSService.updatePaymentStatus(paymentLinkId);
        String userId = (String) httpServletRequest.getAttribute("userId");
        RoomRequest roomRequest = new RoomRequest();
        roomRequest.setCourseId(transaction.getCourseId());
        roomRequest.setLearnerId((userId));

        if (!transaction.getStatus().equals("SUCCESS")) {
            TransactionResponse transactionResponse = TransactionResponse.builder()
                    .transactionId(transaction.getTransactionId())
                    .paymentLinkId(transaction.getPaymentLinkId())
                    .amount(transaction.getAmount())
                    .userId(transaction.getUser().getUserId())
                    .description(transaction.getDescription())
                    .userName(transaction.getUser().getFirstName() + " " + transaction.getUser().getLastName())
                    .status(transaction.getStatus())
                    .orderCode(transaction.getOrderCode())
                    .createdAt(transaction.getCreatedAt())
                    .updatedAt(transaction.getUpdatedAt())
                    .build();
            return ResponseEntity.ok(new ApiResponse<>(true, "Payment status not successfully", transactionResponse));
        }
        roomService.createRoom(roomRequest);
        TransactionResponse transactionResponse = TransactionResponse.builder()
                .transactionId(transaction.getTransactionId())
                .paymentLinkId(transaction.getPaymentLinkId())
                .amount(transaction.getAmount())
                .status(transaction.getStatus())
                .createdAt(transaction.getCreatedAt())
                .userId(transaction.getUser().getUserId())
                .description(transaction.getDescription())
                .userName(transaction.getUser().getFirstName() + " " + transaction.getUser().getLastName())
                .orderCode(transaction.getOrderCode())
                .updatedAt(transaction.getUpdatedAt())
                .build();
        return ResponseEntity.ok(new ApiResponse<>(true, "Payment status checked successfully", transactionResponse));}

    //cancel payment
    @PostMapping("/cancel")
    public ResponseEntity<ApiResponse<Transaction>> cancelPayment(
            @RequestParam String paymentLinkId, HttpServletRequest httpServletRequest,
            @RequestParam(required = false) String cancellationReason) {
        httpServletRequest.getAttribute("userId");
        Transaction transaction = transactionRepository.findByPaymentLinkId(paymentLinkId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));
        payOSService.cancelPayment(paymentLinkId, cancellationReason);

        return ResponseEntity.ok(new ApiResponse<>(true, "Payment cancelled successfully", transaction));
    }

    //     ADMIN
    @PreAuthorize("hasRole('ADMIN')")
//    show all transaction
    @GetMapping("/transactions")
    public ResponseEntity<ApiResponse<List<TransactionResponse>>> getAllTransactions(HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        List<TransactionResponse> transactions = payOSService.getAllTransactions();
        return ResponseEntity.ok(new ApiResponse<>(true, "All transactions retrieved successfully", transactions));
    }

    // cộng trừ tiền theo id wallet
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/add-money")
    public ResponseEntity<ApiResponse<TransactionResponse>> addMoneyToWallet(@RequestParam String userId, @RequestParam Integer amount, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        walletService.addMoneyToWallet(userId, amount);
        return ResponseEntity.ok(new ApiResponse<>(true, "Money change amount to wallet successfully", null));
    }

    //    show transaction by user id learner
    @GetMapping("/history-transactions-learner")
    public ResponseEntity<ApiResponse<List<TransactionResponse>>> getWalletAndTransactionByUserId(HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        List<TransactionResponse> transactions = payOSService.getWalletAndTransactionByUserId(userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "List transaction leaner retrieved successfully", transactions));
    }

    //    show transaction by user id teacher
    @GetMapping("/history-transactions-teacher")
    public ResponseEntity<ApiResponse<List<WithdrawalRequestHistoryResponse>>> getAllWithdrawalRequestsByUserId(HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        List<WithdrawalRequestHistoryResponse> transactions = walletService.getAllWithdrawalRequestsByUserId(userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "List transaction leaner retrieved successfully", transactions));
    }

    // get balance
    @GetMapping("/balance")
    public ResponseEntity<ApiResponse<Double>> getWalletBalance(HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        System.out.println(userId);
        Double balance = walletService.getWalletBalance(userId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Wallet balance retrieved successfully", balance));
    }

    //    rút tiền
    @PostMapping("/request")
    public ResponseEntity<ApiResponse<WithdrawalRequestResponse>> requestWithdrawal(
            @RequestBody WithdrawalRequestDTO requestDTO,
            HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        WithdrawalRequestResponse withdrawalRequest = walletService.createWithdrawalRequest(userId, requestDTO);
        return ResponseEntity.ok(new ApiResponse<>(true, "Withdrawal request created successfully", withdrawalRequest));
    }

    //show all withdrawal request
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/withdrawal-requests")
    public ResponseEntity<ApiResponse<List<WithdrawalRequestResponse>>> getAllWithdrawalRequests(HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        List<WithdrawalRequestResponse> withdrawalRequests = walletService.getAllWithdrawalRequests();
        return ResponseEntity.ok(new ApiResponse<>(true, "All withdrawal requests retrieved successfully", withdrawalRequests));
    }

    //    acp rút tiền
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/approve")
    public ResponseEntity<ApiResponse<WithdrawalRequestResponse>> approveWithdrawalRequest(@RequestParam String withdrawalRequestId, @RequestParam String UserId, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        walletService.approveWithdrawalRequest(UserId, withdrawalRequestId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Withdrawal request approved successfully", null));
    }

    //    update status room theo room của teacherid
    @PreAuthorize("hasRole('TEACHER')")
    @GetMapping("/update-status-room")
    public ResponseEntity<ApiResponse<WithdrawalRequestResponse>> updateStatusRoom(HttpServletRequest httpServletRequest) {
        String userId = (String) httpServletRequest.getAttribute("userId");
        System.out.println("okkeee");
        walletService.updateStatusRoom(userId);
        System.out.println("okkeee 2");
        return ResponseEntity.ok(new ApiResponse<>(true, "Status room updated successfully", null));
    }


    //    từ chối rút tiền
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/reject")
    public ResponseEntity<ApiResponse<WithdrawalRequestResponse>> rejectWithdrawalRequest(@RequestParam String withdrawalRequestId, @RequestParam String UserId, HttpServletRequest httpServletRequest) {
        httpServletRequest.getAttribute("userId");
        walletService.rejectWithdrawalRequest(UserId, withdrawalRequestId);
        return ResponseEntity.ok(new ApiResponse<>(true, "Withdrawal request rejected successfully", null));
    }

    //     % RUT TIEN
//        show all withdraw persent
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/withdrawal-percentage")
    public ResponseEntity<ApiResponse<List<WithdrawalPercentageResponse>>> getAllWithdrawalPercentages(HttpServletRequest httpServletRequest) {
        List<WithdrawalPercentageResponse> withdrawalPercentages = withdrawalPercentageService.getAllWithdrawalPercentages();
        return ResponseEntity.ok(new ApiResponse<>(true, "All withdrawal percentages retrieved successfully", withdrawalPercentages));

    }

    // update percentage
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/update-percentage")
    public ResponseEntity<ApiResponse<WithdrawalPercentageResponse>> updateWithdrawalPercentage(@RequestParam String role, @RequestParam Double percentage, @RequestParam String description) {
        WithdrawalPercentageResponse withdrawalPercentage = withdrawalPercentageService.updateWithdrawalPercentage(role, percentage, description);
        return ResponseEntity.ok(new ApiResponse<>(true, "Withdrawal percentage updated successfully", withdrawalPercentage));
    }


}