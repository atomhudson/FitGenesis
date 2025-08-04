package com.fitgenesis.aiservice.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fitgenesis.aiservice.models.Activity;
import com.fitgenesis.aiservice.models.Recommendation;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@Service
public class ActivityAIService {
    private static final Logger log = LoggerFactory.getLogger(ActivityAIService.class);
    private final GeminiService geminiService;

    public ActivityAIService(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    public Recommendation generateRecommendation(Activity activity) {
        String prompt = createPromptForActivity(activity);
        String apiResponse = geminiService.getAnswer(prompt);
        return processAiResponse(activity, apiResponse);
    }

    private Recommendation processAiResponse(Activity activity, String aiResponse) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(aiResponse);
            JsonNode candidatesNode = rootNode.path("candidates");
            if (!candidatesNode.isArray() || candidatesNode.isEmpty()) {
                throw new IllegalArgumentException("Missing or empty 'candidates' array");
            }
            JsonNode candidate = candidatesNode.get(0);
            JsonNode partsNode = candidate.path("content").path("parts");
            if (!partsNode.isArray() || partsNode.isEmpty()) {
                throw new IllegalArgumentException("Missing or empty 'parts' array inside candidate");
            }
            JsonNode textNode = partsNode.get(0).path("text");
            String jsonContent = textNode.asText()
                    .replaceAll("```json\\n?", "")
                    .replaceAll("\\n?```", "")
                    .trim();
//            log.info("PARSED RESPONSE FROM AI : {}", jsonContent);
            JsonNode analysisJson = mapper.readTree(jsonContent);
            JsonNode analysisNode = analysisJson.path("analysis");
            StringBuilder fullAnalysis = new StringBuilder();
            addAnalysisSection(fullAnalysis, analysisNode, "overall","Overall:");
            addAnalysisSection(fullAnalysis, analysisNode, "pace","Pace:");
            addAnalysisSection(fullAnalysis, analysisNode, "heartRate","Heart-Rate:");
            addAnalysisSection(fullAnalysis, analysisNode, "caloriesBurned","Calories Burned:");
            List<String> improvements = extractImprovement(analysisJson.path("improvements"));
            List<String> suggestion = extractSuggestion(analysisJson.path("suggestions"));
            List<String> safety = extractSafetyGuideLines(analysisJson.path("safety"));
            Recommendation recommendation = new Recommendation();
            recommendation.setActivityId(activity.getId());
            recommendation.setUserId(activity.getUserId());
            recommendation.setActivityType(activity.getActivityType());
            recommendation.setRecommendation(fullAnalysis.toString().trim());
            recommendation.setImprovements(improvements);
            recommendation.setSuggestions(suggestion);
            recommendation.setSafetySuggestions(safety);
            recommendation.setCreatedAt(LocalDateTime.now());
            return recommendation;
        } catch (Exception e) {
            log.error("Error while processing AI response: ", e);
            return createDefaultRecommendation(activity);
        }
    }

    private Recommendation createDefaultRecommendation(Activity activity) {
        Recommendation recommendation = new Recommendation();
        recommendation.setActivityId(activity.getId());
        recommendation.setUserId(activity.getUserId());
        recommendation.setActivityType(activity.getActivityType());
        recommendation.setRecommendation("Unable to generate detailed analysis");
        recommendation.setImprovements(Collections.singletonList("Continue with your current routine"));
        recommendation.setSuggestions(Collections.singletonList("Consider consulting a fitness professional"));
        recommendation.setSafetySuggestions(Arrays.asList(
                "Always warm up before exercise",
                "Stay hydrated",
                "Listen to your body"
        ));
        recommendation.setCreatedAt(LocalDateTime.now());
        return recommendation;
    }

    private List<String> extractSafetyGuideLines(JsonNode safetyNode) {
        List<String> safetyList = new ArrayList<>();
        if(safetyNode.isArray()) {
            safetyNode.forEach(safety -> {
                safetyList.add(safety.asText());
            });
        }
        return safetyList.isEmpty() ? Collections.singletonList("Follow General Safety Guidelines !") : safetyList;
    }

    private List<String> extractSuggestion(JsonNode suggestions) {
        List<String> suggestionList = new ArrayList<>();
        if(suggestions.isArray()) {
            suggestions.forEach(suggestion -> {
                String workout = suggestion.path("workout").asText();
                String description = suggestion.path("description").asText();
                suggestionList.add(String.format("%s : %s", workout, description));
            });
        }
        return suggestionList.isEmpty() ? Collections.singletonList("No specific suggestions provided !") : suggestionList;
    }

    private List<String> extractImprovement(JsonNode improvements) {
        List<String> improvementList = new ArrayList<>();
        if(improvements.isArray()) {
            improvements.forEach(improvement -> {
                String area = improvement.path("area").asText();
                String recommendation = improvement.path("recommendation").asText();
                improvementList.add(String.format("%s : %s", area, recommendation));
            });
        }
        return improvementList.isEmpty() ? Collections.singletonList("No specific improvements provided") : improvementList;
    }

    private void addAnalysisSection(StringBuilder fullAnalysis, JsonNode analysisNode, String key, String prefix) {
        if (!analysisNode.path(key).isMissingNode()) {
            fullAnalysis.append(prefix)
                    .append(analysisNode.path(key).asText())
                    .append("\n\n");
            ;
        }
    }

    private String createPromptForActivity(Activity activity){
        String prompt = String.format("""
            Analyze the following fitness activity data and provide intelligent recommendations in the EXACT JSON format shown below.
            Respond strictly in the following format:
            {
                "analysis": {
                    "overall": "General summary and insight based on activity performance",
                    "pace": "Analysis on the speed, rhythm, or consistency of the workout (if available)",
                    "heartRate": "Insight on heart rate (use from additionalMetrics if available)",
                    "caloriesBurned": "Evaluation based on calories burned and efficiency"
                },
                "improvements": [
                   {
                     "area": "What can be improved (e.g., stamina, intensity, consistency)",
                     "recommendation": "Detailed personalized suggestion for improvement"
                   }
                ],
                "suggestions": [
                   {
                     "workout": "Suggested workout or training",
                     "description": "Detailed explanation and goal of the suggested workout"
                   }
                ],
                "safety": [
                   "Provide safety tips or health precautions based on user's activity intensity and metrics"
                ]
            }
            Here is the activity to analyze:
            Activity ID: %s  
            User ID: %s  
            Activity Type: %s  
            Duration: %d minutes    
            Calories Burned: %d  
            Start Time: %s  
            Additional Metrics: %s
            Please generate a performance-focused, personalized, and health-conscious recommendation report that helps the user improve their fitness journey.
        """,
                activity.getId(),
                activity.getUserId(),
                activity.getActivityType(),
                activity.getDuration(),
                activity.getCaloriesBurned(),
                activity.getStartTime().toString(),
                activity.getAdditionalMetrics()
        );
        return prompt;
    }

}
