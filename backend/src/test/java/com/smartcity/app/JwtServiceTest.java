package com.smartcity.app;

import com.smartcity.app.entity.Role;
import com.smartcity.app.entity.User;
import com.smartcity.app.security.CustomUserDetails;
import com.smartcity.app.security.JwtService;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private static final String TEST_SECRET =
            "VGVzdFNtYXJ0Q2l0eU1hbmFnZW1lbnRTeXN0ZW1Kd3RTZWNyZXRLZXkyMDI2Rm9ySlVuaXRUZXN0aW5n";

    @Test
    void shouldGenerateAndValidateJwtToken() {
        JwtService jwtService = new JwtService(TEST_SECRET, 3600000L);
        User user = new User();
        user.setId(42L);
        user.setFullName("Test Citizen");
        user.setEmail("test@smartcity.gov");
        user.setPasswordHash("hashed");
        user.setRole(Role.CITIZEN);
        user.setActive(true);

        CustomUserDetails details = new CustomUserDetails(user);
        String token = jwtService.generateToken(details);

        assertNotNull(token);
        assertEquals("test@smartcity.gov", jwtService.extractUsername(token));
        assertTrue(jwtService.isTokenValid(token, details));
    }

    @Test
    void shouldRejectExpiredToken() {
        JwtService jwtService = new JwtService(TEST_SECRET, -1000L);
        User user = new User();
        user.setId(1L);
        user.setFullName("Expired User");
        user.setEmail("expired@smartcity.gov");
        user.setPasswordHash("hashed");
        user.setRole(Role.CITIZEN);
        user.setActive(true);

        CustomUserDetails details = new CustomUserDetails(user);
        String token = jwtService.generateToken(details);

        assertThrows(io.jsonwebtoken.ExpiredJwtException.class, () -> jwtService.isTokenValid(token, details));
    }
}
