package com.jlp_backend.mapper;

import com.jlp_backend.dto.request.RegisterRequest;
import com.jlp_backend.dto.response.UserProfileUpdateResponse;
import com.jlp_backend.entity.User;
import org.mapstruct.Mapper;
import org.springframework.stereotype.Component;

@Component
@Mapper(componentModel = "spring")
public interface UserMapper {
    User toRegisterEntity(RegisterRequest userReqDTO);
    UserProfileUpdateResponse toUserProfileUpdateResponse(User user);
}