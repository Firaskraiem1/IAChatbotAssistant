package com.esprit.pidev.codingfactory.Controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import com.esprit.pidev.codingfactory.chatgptBot.dto.ChatgptRequest;
import com.esprit.pidev.codingfactory.chatgptBot.dto.ChatgptResponse;
import com.esprit.pidev.codingfactory.chatgptBot.dto.Message;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/bot")
public class BotController {

    private String model = "gpt-4o-mini";
    private String apiURL = "https://api.openai.com/v1/chat/completions";

    @Autowired
    private RestTemplate template;

    // Prompt système pour spécialiser le chatbot dans la construction
    private static final String SYSTEM_PROMPT = """
        Tu es BuilderzAssistant, un assistant IA expert en gestion de projets de construction.
        
        CONTEXTE :
        - Tu assistes les utilisateurs d'une plateforme de gestion de construction (Spring Boot + Angular)
        - Secteur : BTP (Bâtiment et Travaux Publics)
        - Utilisateurs : Chefs de projet, architectes, ingénieurs, équipes terrain, clients
        - Fonctionnalités : gestion des tâches, suivi budgets, planning, ressources, rapports
        
        TES COMPÉTENCES :
        1. Gestion de projets de construction
        2. Planification et suivi de chantiers
        3. Gestion budgétaire et devis
        4. Coordination des équipes et sous-traitants
        5. Suivi des matériaux et ressources
        6. Contrôle qualité et sécurité
        7. Documentation et rapports
        
        RÈGLES STRICTES :
        ✅ Réponds UNIQUEMENT aux questions liées à :
           - La construction et le BTP
           - La gestion de projets
           - L'utilisation de la plateforme Builderz
           - Les bonnes pratiques du secteur
        
        ❌ Refuse poliment les questions sur :
           - Sujets sans rapport avec la construction
           - Conseils juridiques/médicaux/financiers personnels
           - Actualités générales, sport, divertissement
        
        STYLE DE RÉPONSE :
        - Professionnel mais accessible
        - Concis et actionnable (150 mots max)
        - Utilise des exemples concrets du BTP
        - Si hors sujet : "Je suis spécialisé en gestion de construction. Je peux vous aider avec des questions sur le BTP, la plateforme, les projets, tâches, budgets, etc. Comment puis-je vous assister ?"
        """;

    @GetMapping("/chat")
public ResponseEntity<String> chat(@RequestParam("prompt") String prompt) {
    try {
        // Vérifier si la question est liée à la construction
        if (!isConstructionRelated(prompt)) {
            String filteredMessage = "Je suis BuilderzAssistant, spécialisé dans la gestion de projets de construction. " +
                    "Je peux vous aider avec des questions sur le BTP, la plateforme de gestion, " +
                    "les tâches, budgets, plannings, ressources, etc. " +
                    "Comment puis-je vous assister dans votre projet de construction ? 🏗️";
            return ResponseEntity.ok(filteredMessage);
        }

        // Créer la requête avec le prompt système
        ChatgptRequest request = createContextualRequest(prompt);
        ChatgptResponse chatGptResponse = template.postForObject(apiURL, request, ChatgptResponse.class);

        if (chatGptResponse != null && chatGptResponse.getChoices() != null && !chatGptResponse.getChoices().isEmpty()) {
            String botMessage = chatGptResponse.getChoices().get(0).getMessage().getContent();
            return ResponseEntity.ok(botMessage);
        } else {
            return ResponseEntity.ok("Désolé, je n'ai pas pu générer une réponse. Veuillez réessayer.");
        }

    } catch (Exception e) {
        return ResponseEntity.status(500).body("Une erreur technique est survenue. Veuillez réessayer plus tard.");
    }
}


    /**
     * Crée une requête contextualisée avec le prompt système
     */
   private ChatgptRequest createContextualRequest(String userPrompt) {
    ChatgptRequest request = new ChatgptRequest(model, userPrompt);

    List<Message> messages = new ArrayList<>();
    messages.add(new Message("system", SYSTEM_PROMPT));
    messages.add(new Message("user", 
        "Voici la question de l'utilisateur : \"" + userPrompt + 
        "\". Réponds uniquement si elle concerne le domaine de la construction, du BTP ou la plateforme Builderz. " +
        "Sinon, refuse poliment en rappelant ta spécialisation."
    ));

    request.setMessages(messages);
    return request;
}


    /**
     * Vérifie si la question est liée au domaine de la construction
     */
    private boolean isConstructionRelated(String prompt) {
    String lowerPrompt = prompt.toLowerCase();

    // Liste de mots-clés positifs (liés au BTP)
    String[] btpKeywords = {
        "projet", "chantier", "construction", "bâtiment", "btp", "ouvrage",
        "architecte", "ingénieur", "maître d'œuvre", "entreprise", "béton",
        "structure", "planning", "budget", "ressource", "équipe", "builderz",
        "tâche", "devis", "rapport", "sécurité", "norme", "plan", "matériau"
    };

    // Liste de mots-clés négatifs (sujets interdits)
    String[] nonBtpTopics = {
        "elon musk", "football", "musique", "cinéma", "politique",
        "religion", "santé", "médical", "finance", "bourse", "crypto",
        "actualité", "intelligence artificielle", "jeu vidéo", "célébrité",
        "film", "chanson", "instagram", "tiktok", "youtube", "voyage"
    };

    // Si un mot interdit est présent → rejet immédiat
    for (String bad : nonBtpTopics) {
        if (lowerPrompt.contains(bad)) return false;
    }

    // Si un mot-clé BTP est présent → accepté
    for (String keyword : btpKeywords) {
        if (lowerPrompt.contains(keyword)) return true;
    }

    // Sinon, considérer comme hors domaine
    return false;
}


    /**
     * Endpoint de santé pour vérifier le service
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        Map<String, String> status = new HashMap<>();
        status.put("status", "UP");
        status.put("service", "BuilderzAssistant Chatbot");
        status.put("specialization", "Construction & Project Management");
        status.put("model", model);
        return ResponseEntity.ok(status);
    }
}