package com.jlp_backend.service;

import com.jlp_backend.dto.request.PayOSRequest;
import com.jlp_backend.dto.response.PayOSResponse;
import com.jlp_backend.dto.response.TransactionResponse;
import com.jlp_backend.entity.Course;
import com.jlp_backend.entity.Transaction;
import com.jlp_backend.entity.User;
import com.jlp_backend.repository.CourseRepository;
import com.jlp_backend.repository.TransactionRepository;
import com.jlp_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PayOSService {

    private final RestTemplate restTemplate;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;

    @Value("${payos.client-id}")
    private String clientId;

    @Value("${payos.api-key}")
    private String apiKey;

    @Value("${payos.checksum-key}")
    private String checksumKey;

    @Value("${payos.cancel-url}")
    private String cancelUrl;

    @Value("${payos.return-url}")
    private String returnUrl;

    // create qr
    private final String payosUrl = "https://api-merchant.payos.vn/v2/payment-requests";


    public PayOSResponse createPaymentLink(String userId, String courseId) {
        // Tìm user
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));


        // Teachers are not allowed to create rooms from their own Courses.
        if (course.getTeacher().getUser().getUserId().equals(user.getUserId())) {
            throw new IllegalArgumentException("You can't book a course for yourself.");
        }

        // Tạo orderCode duy nhất
        Long orderCode = System.currentTimeMillis();
//       Find price of course
        Integer price = courseRepository.findById(courseId).get().getPrice();

        // Tạo request DTO
        PayOSRequest requestDTO = new PayOSRequest();
        requestDTO.setOrderCode(orderCode);
        requestDTO.setAmount(price);
//        lấy 25 kí tự tối đa từ tiêu đề khóa học
        String title = course.getTitle();
        String truncatedTitle = title.length() > 15 ? title.substring(0, 15) + "..." : title;
        System.out.println(truncatedTitle);
        requestDTO.setDescription("Desc : " + truncatedTitle);
        requestDTO.setCancelUrl(cancelUrl); // Lấy từ file cấu hình
        requestDTO.setReturnUrl(returnUrl); // Lấy từ file cấu hình
        requestDTO.setExpiredAt(System.currentTimeMillis() / 1000 + 1800); // Hết hạn sau 30 phút
        requestDTO.setItems(Collections.singletonList(
                new PayOSRequest.ItemDTO(course.getTitle(), 1, price)
        ));

        // Tạo signature
        String signature = generateSignature(requestDTO);
        requestDTO.setSignature(signature);
        // Tạo headers
        HttpHeaders headers = new HttpHeaders();
        headers.set("x-client-id", clientId);
        headers.set("x-api-key", apiKey);
        headers.set("Content-Type", "application/json");

        // Gửi yêu cầu tới PayOS
        HttpEntity<PayOSRequest> request = new HttpEntity<>(requestDTO, headers);
        ResponseEntity<PayOSResponse> response = restTemplate.exchange(
                payosUrl, HttpMethod.POST, request, PayOSResponse.class);

        PayOSResponse payOSResponse = response.getBody();
        if (payOSResponse == null || !"00".equals(payOSResponse.getCode())) {
            throw new RuntimeException("Failed to create payment link: " + payOSResponse.getDesc());
        }

        // Lưu giao dịch vào database
        Transaction transaction = Transaction.builder()
                .user(user)
                .orderCode(orderCode)
                .amount(price)
                .description("Thanh toán khóa học: " + course.getTitle())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .courseId(courseId)
                .status("PENDING")
                .paymentLinkId(payOSResponse.getData().getPaymentLinkId())
                .build();
        transactionRepository.save(transaction);

        return payOSResponse;
    }

    // check status payment
// Thêm phương thức kiểm tra trạng thái giao dịch
    public void updatePaymentStatus(String paymentLinkId) {
        // Tạo headers cho request
        HttpHeaders headers = new HttpHeaders();
        headers.set("x-client-id", clientId);
        headers.set("x-api-key", apiKey);
        headers.set("Content-Type", "application/json");

        // Gửi yêu cầu tới PayOS để kiểm tra trạng thái
        HttpEntity<String> request = new HttpEntity<>(headers);
        ResponseEntity<Map> response = restTemplate.exchange(
                payosUrl + "/" + paymentLinkId,
                HttpMethod.GET,
                request,
                Map.class
        );

        Map<String, Object> responseBody = response.getBody();
        if (responseBody == null || !"00".equals(responseBody.get("code"))) {
            throw new RuntimeException("Failed to check payment status: " + responseBody.get("desc"));
        }

        // Lấy trạng thái từ response
        Map<String, Object> data = (Map<String, Object>) responseBody.get("data");
        String status = (String) data.get("status");

        // Tìm giao dịch trong database
        Transaction transaction = transactionRepository.findByPaymentLinkId(paymentLinkId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        // Cập nhật trạng thái giao dịch
        switch (status) {
            case "PAID":
                transaction.setStatus("SUCCESS");
                transaction.setUpdatedAt(LocalDateTime.now());
                break;
            case "CANCELLED":
            case "EXPIRED":
                transaction.setStatus("CANCELLED");
                transaction.setUpdatedAt(LocalDateTime.now());
                break;
            case "PENDING":
                transaction.setStatus("PENDING");
                transaction.setUpdatedAt(LocalDateTime.now());
                break;
            default:
                throw new RuntimeException("Unknown payment status: " + status);
        }

        transactionRepository.save(transaction);
    }

    // cancel payment
    public void cancelPayment(String paymentLinkId, String cancellationReason) {
        // Tạo headers cho request
        HttpHeaders headers = new HttpHeaders();
        headers.set("x-client-id", clientId);
        headers.set("x-api-key", apiKey);
        headers.set("Content-Type", "application/json");

        // Tạo body cho request hủy
        Map<String, String> body = new HashMap<>();
        if (cancellationReason != null && !cancellationReason.isEmpty()) {
            body.put("cancellationReason", cancellationReason);
        }

        // Gửi yêu cầu tới PayOS để hủy giao dịch
        HttpEntity<Map<String, String>> request = new HttpEntity<>(body, headers);
        ResponseEntity<Map> response = restTemplate.exchange(
                payosUrl + "/" + paymentLinkId + "/cancel",
                HttpMethod.POST,
                request,
                Map.class
        );

        Map<String, Object> responseBody = response.getBody();
        if (responseBody == null || !"00".equals(responseBody.get("code"))) {
            throw new RuntimeException("Failed to cancel payment: " + responseBody.get("desc"));
        }

        Transaction transaction = transactionRepository.findByPaymentLinkId(paymentLinkId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        transaction.setStatus("CANCELLED");
        transaction.setUpdatedAt(LocalDateTime.now());
        transactionRepository.save(transaction);
    }

    private String generateSignature(PayOSRequest requestDTO) {
        try {
            // dịn dạng signature
            String data = String.format(
                    "amount=%d&cancelUrl=%s&description=%s&orderCode=%d&returnUrl=%s",
                    requestDTO.getAmount(),
                    requestDTO.getCancelUrl(),
                    requestDTO.getDescription(),
                    requestDTO.getOrderCode(),
                    requestDTO.getReturnUrl()
            );

            // signature
            Mac sha256HMAC = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKey = new SecretKeySpec(checksumKey.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            sha256HMAC.init(secretKey);
            byte[] hash = sha256HMAC.doFinal(data.getBytes(StandardCharsets.UTF_8));

            // Chuyển đổi thành hex string
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            throw new RuntimeException("Error generating signature: " + e.getMessage());
        }
    }

    //    get all transactions
    public List<TransactionResponse> getAllTransactions() {
        return transactionRepository.findAllTransaction().stream()
                .map(transaction -> TransactionResponse.builder()
                        .transactionId(transaction.getTransactionId())
                        .orderCode(transaction.getOrderCode())
                        .userId(transaction.getUser().getUserId())
                        .courseId(transaction.getCourseId())
                        .amount(transaction.getAmount())
                        .description(transaction.getDescription())
                        .createdAt(transaction.getCreatedAt())
                        .updatedAt(transaction.getUpdatedAt())
                        .status(transaction.getStatus())
                        .paymentLinkId(transaction.getPaymentLinkId())
                        .build())
                .toList();
    }

    //    show detail wallet and transaction by userid
    public List<TransactionResponse> getWalletAndTransactionByUserId(String userId) {

        return transactionRepository.findAllTransactionByUser_UserId(userId).stream()
                .map(transaction -> TransactionResponse.builder()
                        .transactionId(transaction.getTransactionId())
                        .orderCode(transaction.getOrderCode())
                        .userId(transaction.getUser().getUserId())
                        .courseId(transaction.getCourseId())
                        .amount(transaction.getAmount())
                        .description(transaction.getDescription())
                        .createdAt(transaction.getCreatedAt())
                        .updatedAt(transaction.getUpdatedAt())
                        .status(transaction.getStatus())
                        .paymentLinkId(transaction.getPaymentLinkId())
                        .build())
                .toList();
    }



}