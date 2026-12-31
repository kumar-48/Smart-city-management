package com.smartcity.app;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartcity.app.dto.AuthDtos.LoginRequest;
import com.smartcity.app.dto.AuthDtos.RegisterRequest;
import com.smartcity.app.dto.ComplaintDtos.CreateComplaintRequest;
import com.smartcity.app.entity.ComplaintCategory;
import com.smartcity.app.entity.Priority;
import com.smartcity.app.entity.Role;
import com.smartcity.app.entity.User;
import com.smartcity.app.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthAndComplaintIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setupAdmin() {
        if (!userRepository.existsByEmailIgnoreCase("admin-it@smartcity.gov")) {
            User admin = new User();
            admin.setFullName("IT Admin");
            admin.setEmail("admin-it@smartcity.gov");
            admin.setPasswordHash(passwordEncoder.encode("Admin@123"));
            admin.setRole(Role.ADMIN);
            admin.setActive(true);
            userRepository.save(admin);
        }
    }

    @Test
    void fullCitizenComplaintWorkflowAndRbac() throws Exception {
        // 1. Register citizen
        RegisterRequest registerReq = new RegisterRequest(
                "Integration Citizen",
                "citizen-it@smartcity.gov",
                "Citizen@123",
                "555-1234",
                "10 Main St"
        );

        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.role").value("CITIZEN"))
                .andExpect(jsonPath("$.user.passwordHash").doesNotExist())
                .andReturn();

        String citizenToken = objectMapper.readTree(regResult.getResponse().getContentAsString())
                .get("token").asText();

        // 2. Citizen cannot access admin analytics
        mockMvc.perform(get("/api/analytics/dashboard")
                        .header("Authorization", "Bearer " + citizenToken))
                .andExpect(status().isForbidden());

        // 3. Citizen submits complaint
        CreateComplaintRequest complaintReq = new CreateComplaintRequest(
                "Broken water valve on Main St",
                "Water is continuously leaking near the bus stop on Main St.",
                ComplaintCategory.WATER_SUPPLY,
                Priority.HIGH,
                "10 Main St, Central Ward",
                null
        );

        MvcResult compResult = mockMvc.perform(post("/api/complaints")
                        .header("Authorization", "Bearer " + citizenToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(complaintReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.trackingId").isNotEmpty())
                .andExpect(jsonPath("$.status").value("SUBMITTED"))
                .andReturn();

        String trackingId = objectMapper.readTree(compResult.getResponse().getContentAsString())
                .get("trackingId").asText();

        // 4. Citizen can track own complaint
        mockMvc.perform(get("/api/complaints/track/" + trackingId)
                        .header("Authorization", "Bearer " + citizenToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Broken water valve on Main St"));

        // 5. Admin logs in and views analytics
        LoginRequest adminLogin = new LoginRequest("admin-it@smartcity.gov", "Admin@123");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(adminLogin)))
                .andExpect(status().isOk())
                .andReturn();

        String adminToken = objectMapper.readTree(loginResult.getResponse().getContentAsString())
                .get("token").asText();

        mockMvc.perform(get("/api/analytics/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalComplaints").isNumber());
    }
}
