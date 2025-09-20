package com.jlp_backend.repository;

import com.jlp_backend.entity.Resource;
import com.jlp_backend.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResourceRepository extends JpaRepository<Resource, String> {
    List<Resource> findByRoom(Room room);
}
