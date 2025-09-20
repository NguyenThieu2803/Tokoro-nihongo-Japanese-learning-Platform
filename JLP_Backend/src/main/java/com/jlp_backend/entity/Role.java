package com.jlp_backend.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.HashSet;
import java.util.Set;

@Entity
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "role")
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Role {
    @Id
    @Column(name = "role_name", unique = true, nullable = false, length = 100)
    String name;

    @Column(name = "description", columnDefinition = "NVARCHAR(255)")
    String description;

    @Transient
    @ManyToMany(mappedBy = "role")
    Set<User> users = new HashSet<>();

    // Constructors
    public Role(String name, String description) {
        this.name = name;
        this.description = description;
    }
}


