package com.ats.talentforge.service.interfaces;

import com.ats.talentforge.dto.request.LoginRequest;
import com.ats.talentforge.dto.request.RegisterRequest;
import com.ats.talentforge.dto.response.AuthResponse;
import com.ats.talentforge.dto.response.UserResponse;

public interface AuthService {
    UserResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
}
