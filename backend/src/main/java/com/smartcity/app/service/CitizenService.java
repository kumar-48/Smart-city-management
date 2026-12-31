package com.smartcity.app.service;

import com.smartcity.app.dto.AuthDtos.UpdateProfileRequest;
import com.smartcity.app.dto.AuthDtos.UserResponse;
import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.security.CustomUserDetails;

public interface CitizenService {
    PageResponse<UserResponse> getAllCitizens(String search, int page, int size, String sortBy, String sortDir);
    UserResponse getCitizenById(Long id, CustomUserDetails currentUser);
    UserResponse updateCitizen(Long id, UpdateProfileRequest request, CustomUserDetails currentUser);
}
