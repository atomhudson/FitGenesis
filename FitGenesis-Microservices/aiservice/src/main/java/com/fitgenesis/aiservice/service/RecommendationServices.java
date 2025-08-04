package com.fitgenesis.aiservice.service;

import com.fitgenesis.aiservice.models.Recommendation;
import com.fitgenesis.aiservice.repository.RecommendationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RecommendationServices {

    private final RecommendationRepository recommendationRepository;

    public RecommendationServices(RecommendationRepository recommendationRepository) {
        this.recommendationRepository = recommendationRepository;
    }

    public List<Recommendation> getUserRecommendation(String userId) {
        return recommendationRepository.findByUserId(userId);
    }

    public Recommendation getActivityRecommendation(String activityId) {
        return recommendationRepository
                .findByActivityId(activityId)
                .orElseThrow(() -> new RuntimeException("No Recommendation found for activity id " + activityId));
    }
}
