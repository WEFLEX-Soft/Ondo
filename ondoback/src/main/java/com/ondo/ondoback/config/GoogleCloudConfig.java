package com.ondo.ondoback.config;

import com.google.api.gax.core.FixedCredentialsProvider;
import com.google.auth.oauth2.GoogleCredentials;
import com.google.cloud.speech.v1.SpeechClient;
import com.google.cloud.speech.v1.SpeechSettings;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.io.FileInputStream;
import java.io.IOException;
@Configuration
public class GoogleCloudConfig {

    @Bean
    public SpeechSettings speechSettings() {
        try {
            String credPath = System.getenv("GOOGLE_APPLICATION_CREDENTIALS");
            if (credPath == null) {
                throw new IllegalStateException("GOOGLE_APPLICATION_CREDENTIALS is not set");
            }

            GoogleCredentials credentials =
                    GoogleCredentials.fromStream(new FileInputStream(credPath));

            return SpeechSettings.newBuilder()
                    .setCredentialsProvider(FixedCredentialsProvider.create(credentials))
                    .build();

        } catch (Exception e) {
            throw new RuntimeException("Failed to load Google credentials", e);
        }
    }

    @Bean
    public SpeechClient speechClient() throws IOException {

        String credPath = System.getenv("GOOGLE_APPLICATION_CREDENTIALS");
        if (credPath == null) {
            throw new IllegalStateException("GOOGLE_APPLICATION_CREDENTIALS is not set");
        }

        GoogleCredentials credentials =
                GoogleCredentials.fromStream(new FileInputStream(credPath));

        SpeechSettings settings =
                SpeechSettings.newBuilder()
                        .setCredentialsProvider(
                                FixedCredentialsProvider.create(credentials)
                        )
                        .build();

        return SpeechClient.create(settings);
    }
}
