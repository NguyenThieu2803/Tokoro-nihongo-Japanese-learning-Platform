package com.jlp_backend.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Entity
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Table(name = "withdrawal_percentage")
public class WithdrawalPercentage {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    String withdrawalPercentageId;

    @Column(name = "role", nullable = false)
    String role;

    @Column(name = "percentage", nullable = false)
    Double percentage;

    @Column(name = "description")
    String description;
}