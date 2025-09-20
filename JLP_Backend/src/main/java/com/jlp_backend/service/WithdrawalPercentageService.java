package com.jlp_backend.service;

import com.jlp_backend.dto.response.WithdrawalPercentageResponse;
import com.jlp_backend.entity.WithdrawalPercentage;
import com.jlp_backend.repository.WithdrawalPercentageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
@Service
@RequiredArgsConstructor
public class WithdrawalPercentageService {
    private final WithdrawalPercentageRepository withdrawalPercentageRepository;


    //    show all withdrawal percentage
    public List<WithdrawalPercentageResponse> getAllWithdrawalPercentages() {
        List<WithdrawalPercentage> withdrawalPercentages = withdrawalPercentageRepository.findAll();
        return withdrawalPercentages.stream()
                .map(withdrawalPercentage -> WithdrawalPercentageResponse.builder()
                        .role(withdrawalPercentage.getRole())
                        .percentage(withdrawalPercentage.getPercentage())
                        .description(withdrawalPercentage.getDescription())
                        .build())
                .toList();
    }

    // update percentage
    public WithdrawalPercentageResponse updateWithdrawalPercentage(String role, Double percentage, String description) {
        WithdrawalPercentage withdrawalPercentage = withdrawalPercentageRepository.findByRole(role).orElseThrow(() -> new RuntimeException("Withdrawal percentage not found"));
        withdrawalPercentage.setPercentage(percentage);
        withdrawalPercentage.setDescription(description);
        withdrawalPercentageRepository.save(withdrawalPercentage);
        return WithdrawalPercentageResponse.builder()
                .role(withdrawalPercentage.getRole())
                .percentage(withdrawalPercentage.getPercentage())
                .description(withdrawalPercentage.getDescription())
                .build();
    }
}
