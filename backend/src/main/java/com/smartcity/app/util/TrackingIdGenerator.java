package com.smartcity.app.util;

import java.security.SecureRandom;
import java.time.Year;

public final class TrackingIdGenerator {

    private static final String ALPHANUM = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private TrackingIdGenerator() {
    }

    public static String generateComplaintTrackingId() {
        return "CMP-" + Year.now().getValue() + "-" + randomCode(6);
    }

    public static String generateServiceRequestNumber() {
        return "SRV-" + Year.now().getValue() + "-" + randomCode(6);
    }

    private static String randomCode(int length) {
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(ALPHANUM.charAt(RANDOM.nextInt(ALPHANUM.length())));
        }
        return sb.toString();
    }
}
