package com.jlp_backend.entity;

import com.jlp_backend.enums.FileType;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Resource {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    String resourceId;

    @ManyToOne
    @JoinColumn(name = "room_id", nullable = false)
    Room room;

    @Column(nullable = false)
    String fileName;

    @Column(nullable = false)
    String fileUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    FileType type;

    @Column(nullable = false)
    float fileSize;

    @Column(nullable = false)
    LocalDateTime uploadDate;
}
