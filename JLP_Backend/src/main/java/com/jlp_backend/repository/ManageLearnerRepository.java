package com.jlp_backend.repository;

import com.jlp_backend.entity.User;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ManageLearnerRepository extends JpaRepository<User, String> {
    @Query("SELECT u FROM User u JOIN u.roles r WHERE r.name = :roleName")
    List<User> findAllByRole(@Param("roleName") String roleName);
}
