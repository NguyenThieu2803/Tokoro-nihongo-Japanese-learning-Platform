package com.jlp_backend.service;

import com.jlp_backend.dto.request.WithdrawalRequestDTO;
import com.jlp_backend.dto.response.WithdrawalRequestHistoryResponse;
import com.jlp_backend.dto.response.WithdrawalRequestResponse;
import com.jlp_backend.entity.*;
import com.jlp_backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.chrono.ChronoLocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WalletService {

    private final WalletRepository walletRepository;
    private final UserRepository userRepository;
    private final WithdrawalRequestRepository withdrawalRequestRepository;
    private final TeacherRepository teacherRepository;
    private final RoomRepository roomRepository;
    private final CourseRepository courseRepository;
    private final WithdrawalPercentageRepository withdrawalPercentageRepository;


    public Double getWalletBalance(String userId) {
        Wallet wallet = walletRepository.findByUserUserId(userId)
                .orElseThrow(() -> new RuntimeException("Wallet not found"));
        return wallet.getBalance();
    }

    @Transactional
    public Wallet creditWallet(String walletId, Double amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("Amount must be positive");
        }
        Wallet wallet = walletRepository.findById(walletId)
                .orElseThrow(() -> new RuntimeException("Wallet not found"));
        wallet.setBalance(wallet.getBalance() + amount);
        return walletRepository.save(wallet);
    }

    @Transactional
    public Wallet debitWallet(String walletId, Double amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("Amount must be positive");
        }
        Wallet wallet = walletRepository.findById(walletId)
                .orElseThrow(() -> new RuntimeException("Wallet not found"));
        if (wallet.getBalance() < amount && amount > 0) {
            throw new RuntimeException("Insufficient balance");
        }
        wallet.setBalance(wallet.getBalance() - amount);
        return walletRepository.save(wallet);
    }

    @Transactional
    public void addMoneyToWallet(String userId, Integer amount) {
        System.out.println("sssssssssssssssssssssssss");

//        lấy role của user
        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        String role = user.getRoles().stream()
                .filter(r -> r.getName().equals("TEACHER") || r.getName().equals("LEARNER"))
                .findFirst()
                .map(Role::getName)
                .orElseThrow(() -> new RuntimeException("Role not found"));
        double percentage = withdrawalPercentageRepository.findByRole(role)
                .orElseThrow(() -> new RuntimeException("Withdrawal percentage not found"))
                .getPercentage();
        Wallet wallet = walletRepository.findByUserUserId(userId)
                .orElseThrow(() -> new RuntimeException("Wallet not found"));
        System.out.println("percentage"+percentage);
        amount = (int) (amount * (100 - percentage) / 100);
        System.out.println(amount);
        try {
            wallet.setBalance(wallet.getBalance() + amount);
            walletRepository.save(wallet);
        } catch (Exception e) {
            throw new RuntimeException("Error in changing amount money to wallet");
        }
    }

    //   yêu cầu rút tiền
    @Transactional
    public WithdrawalRequestResponse createWithdrawalRequest(String userId, WithdrawalRequestDTO requestDTO) {
        // Tìm User theo userId
        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Wallet wallet = walletRepository.findByUserUserId(userId)
                .orElseThrow(() -> new RuntimeException("Wallet not found"));
        if (wallet.getBalance() < requestDTO.getAmount()) {
            throw new RuntimeException("Insufficient balance");
        }
        // Tạo WithdrawalRequest
        WithdrawalRequest withdrawalRequest = WithdrawalRequest.builder()
                .user(user)
                .accountHolder(requestDTO.getAccountHolder())
                .accountNumber(requestDTO.getAccountNumber())
                .bankCode(requestDTO.getBankCode())
                .amount(requestDTO.getAmount())
                .withdrawalType(requestDTO.getWithdrawalType())
                .description(requestDTO.getDescription())
                .status("PENDING") // Trạng thái ban đầu
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .role(user.getRoles().stream()
                        .filter(role -> "TEACHER".equalsIgnoreCase(role.getName()))
                        .findFirst()
                        .map(Role::getName)
                        .orElse("LEARNER"))                .build();
        withdrawalRequestRepository.save(withdrawalRequest);
        return new WithdrawalRequestResponse(
                withdrawalRequest.getWithdrawalRequestId(),
                withdrawalRequest.getUser().getUserId(),
                withdrawalRequest.getUser().getFirstName() + " " + withdrawalRequest.getUser().getLastName(),
                withdrawalRequest.getAccountHolder(),
                withdrawalRequest.getAccountNumber(),
                withdrawalRequest.getBankCode(),
                withdrawalRequest.getAmount(),
                withdrawalRequest.getWithdrawalType(),
                withdrawalRequest.getDescription(),
                withdrawalRequest.getStatus(),
                withdrawalRequest.getRole(),
                withdrawalRequest.getCreatedAt(),
                withdrawalRequest.getUpdatedAt()
        );
    }

    public void createWallet(String userId) {
        Wallet wallet = Wallet.builder()
                .balance(0.0)
                .user(userRepository.findByUserId(userId)
                        .orElseThrow(() -> new RuntimeException("User not found")))
                .build();
        walletRepository.save(wallet);
    }

    //    get all withdrawal request
    public List<WithdrawalRequestResponse> getAllWithdrawalRequests() {
        return withdrawalRequestRepository.findAll().stream()
                .map(withdrawalRequest -> new WithdrawalRequestResponse(
                        withdrawalRequest.getWithdrawalRequestId(),
                        withdrawalRequest.getUser().getUserId(),
                        withdrawalRequest.getUser().getFirstName() + " " + withdrawalRequest.getUser().getLastName(),
                        withdrawalRequest.getAccountHolder(),
                        withdrawalRequest.getAccountNumber(),
                        withdrawalRequest.getBankCode(),
                        withdrawalRequest.getAmount(),
                        withdrawalRequest.getWithdrawalType(),
                        withdrawalRequest.getDescription(),
                        withdrawalRequest.getStatus(),
                        withdrawalRequest.getRole(),
                        withdrawalRequest.getCreatedAt(),
                        withdrawalRequest.getUpdatedAt()
                ))
                .collect(Collectors.toList());
    }

    //    show all withdrawal request by user id
    public List<WithdrawalRequestHistoryResponse> getAllWithdrawalRequestsByUserId(String userId) {
        return withdrawalRequestRepository.findAllByUserUserId(userId).stream()
                .map(withdrawalRequest -> new WithdrawalRequestHistoryResponse(
                        withdrawalRequest.getWithdrawalRequestId(),
                        withdrawalRequest.getAmount(),
                        withdrawalRequest.getStatus(),
                        withdrawalRequest.getCreatedAt(),
                        withdrawalRequest.getUpdatedAt()
                ))
                .collect(Collectors.toList());
    }

    //    phê duyệt yêu cầu rút tiền
    @Transactional
    public void approveWithdrawalRequest(String UserId, String withdrawalRequestId) {
        Wallet wallet = walletRepository.findByUserUserId(UserId)
                .orElseThrow(() -> new RuntimeException("Wallet not found"));
        WithdrawalRequest withdrawalRequest = withdrawalRequestRepository.findByWithdrawalRequestId(withdrawalRequestId)
                .orElseThrow(() -> new RuntimeException("Withdrawal request not found"));
        if (wallet.getBalance() < withdrawalRequest.getAmount()) {
            throw new RuntimeException("Insufficient balance");
        }
        wallet.setBalance(wallet.getBalance() - withdrawalRequest.getAmount());
        withdrawalRequest.setStatus("APPROVED");
    }

    //    từ chối yêu cầu rút tiền
    @Transactional
    public void rejectWithdrawalRequest(String UserId, String withdrawalRequestId) {
        WithdrawalRequest withdrawalRequest = withdrawalRequestRepository.findByWithdrawalRequestId(withdrawalRequestId)
                .orElseThrow(() -> new RuntimeException("Withdrawal request not found"));
        withdrawalRequest.setStatus("REJECTED");
    }

    public void updateStatusRoom(String userId) {
        System.out.println("updateStatusRoom"+userId);
        Teacher teacher = teacherRepository.findByUser_UserId(userId)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));
        List<Course> courses = courseRepository.findAllByTeacher(teacher);
//        List<Room> rooms = new ArrayList<>();

        System.out.println("coursesd: " + courses.size());
        for (Course course : courses) {
            List<Room> roomList = roomRepository.findByCourse(course);
            for (Room room : roomList) {
               if(room.getIsActive()==true){
                     if (room.getEndDate().isBefore(ChronoLocalDate.from(LocalDateTime.now()))) {
                          room.setIsActive(false);
                          addMoneyToWallet(userId, course.getPrice());
                     }
               }
            }
        }

    }
}




