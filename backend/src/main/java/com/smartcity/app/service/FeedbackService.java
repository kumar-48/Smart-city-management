package com.smartcity.app.service;

import com.smartcity.app.dto.FeedbackDtos.*;
import com.smartcity.app.dto.PageResponse;
import com.smartcity.app.security.CustomUserDetails;

public interface FeedbackService {
    FeedbackResponse create(CreateFeedbackRequest request, CustomUserDetails currentUser);
    PageResponse<FeedbackResponse> getAll(int page, int size, CustomUserDetails currentUser);
}
