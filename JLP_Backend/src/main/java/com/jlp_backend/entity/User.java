package com.jlp_backend.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.jlp_backend.entity.forum.Comment;
import com.jlp_backend.entity.forum.ForumPost;
import com.jlp_backend.entity.forum.Reaction;
import com.jlp_backend.enums.Provider;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.HashSet;
import java.util.Set;
import java.time.LocalDateTime;

@Entity
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Inheritance(strategy = InheritanceType.JOINED)
@Table(name = "`user`")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "user_id", nullable = false, updatable = false)
    String userId;

    @Column(name = "first_name", length = 100)
    String firstName;

    @Column(name = "last_name", length = 100)
    String lastName;

    Boolean gender;

    @Column(name = "phone_number", length = 15)
    String phoneNumber;

    @Column(name = "address", columnDefinition = "NVARCHAR(255)")
    String address;

    @Column(name = "country", columnDefinition = "NVARCHAR(100)")
    String country;

    @Column(name = "email", nullable = false, unique = true, length = 255)
    String email;

    @Column(name = "avatar", length = 255)
    String avatar;

    @Column(name = "public_id", length = 255)
    String public_id;
    @ManyToOne
    @JoinColumn(name = "level_id", nullable = true)
    @JsonBackReference
    Level level;

    @Column(name = "password", length = 255)
    String password;

    @ManyToMany
    @JoinTable(
            name = "user_roles",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "role_name")
    )
    Set<Role> roles = new HashSet<>();

    @Column(name = "provider")
    @Enumerated(EnumType.STRING)
    Provider provider;

    @JsonIgnore
    @OneToMany(mappedBy = "author", cascade = CascadeType.ALL, orphanRemoval = true)
    Set<ForumPost> posts = new HashSet<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    Set<Comment> comment = new HashSet<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL)
    Set<Reaction> likes = new HashSet<>();

    @JsonIgnore
    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    Set<Transaction> transactions = new HashSet<>();


    public Object getFullName() {
        return firstName + " " + lastName;
    }

    public String getAvatarUrl() {
        return avatar;
    }

    @JsonIgnore // Nếu không muốn serialize danh sách này

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    Set<WithdrawalRequest> withdrawalRequests = new HashSet<>();

    @Column(name = "created_at")
    LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "status")
    Boolean status;


}
