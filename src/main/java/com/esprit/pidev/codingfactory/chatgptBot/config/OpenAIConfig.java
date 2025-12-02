package com.esprit.pidev.codingfactory.chatgptBot.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

@Configuration
public class OpenAIConfig {

    private String openaiApiKey = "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";

    @Bean
    public RestTemplate template() {
        RestTemplate restTemplate = new RestTemplate();
        restTemplate.getInterceptors().add((request, body, execution) -> {
            request.getHeaders().add("Authorization", "Bearer " + openaiApiKey);
            return execution.execute(request, body);
        });
        return restTemplate;
    }
}