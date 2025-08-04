package com.fitgenesis.aiservice.controller;

import com.fitgenesis.aiservice.models.Recommendation;
import com.fitgenesis.aiservice.service.RecommendationServices;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {
    private final RecommendationServices recommendationServices;

    public RecommendationController(RecommendationServices recommendationServices) {
        this.recommendationServices = recommendationServices;
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Recommendation>> getUserRecommendations(@PathVariable("userId") String userId) {
        return ResponseEntity.ok(recommendationServices.getUserRecommendation(userId));
    }

    @GetMapping("/activity/{activityId}")
    public ResponseEntity<Recommendation> getActivityRecommendations(@PathVariable("activityId") String activityId) {
        return ResponseEntity.ok(recommendationServices.getActivityRecommendation(activityId));
    }

}
