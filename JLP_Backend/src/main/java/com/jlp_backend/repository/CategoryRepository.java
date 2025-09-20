package com.jlp_backend.repository;

import com.jlp_backend.entity.forum.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    Category findByName(String name);

    //    get all category
    List<Category> findAll();



}