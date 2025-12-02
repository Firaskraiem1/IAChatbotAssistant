package com.esprit.pidev.codingfactory.chatgptBot.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
public class ChatgptRequest {

    private String model;
    private List<Message> messages;
    private Double temperature = 0.7;  // Créativité modérée pour réponses équilibrées
    private Integer max_tokens = 300;   // Limite pour des réponses concises

    // Constructeur original pour compatibilité
    public ChatgptRequest(String model, String prompt) {
        this.model = model;
        this.messages = new ArrayList<>();
        this.messages.add(new Message("user", prompt));
    }
    
    // Nouveau constructeur pour messages multiples (avec système prompt)
    public ChatgptRequest(String model, List<Message> messages) {
        this.model = model;
        this.messages = messages;
    }
}