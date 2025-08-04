package com.fitgenesis.aiservice.service;

import com.fitgenesis.aiservice.models.Activity;
import com.fitgenesis.aiservice.models.Recommendation;
import com.fitgenesis.aiservice.repository.RecommendationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

@Service
public class ActivityMessageListener {

    private static final Logger log = LoggerFactory.getLogger(ActivityMessageListener.class);

    private final ActivityAIService activityAIService;
    private final RecommendationRepository recommendationRepository;

    public ActivityMessageListener(ActivityAIService activityAIService, RecommendationRepository recommendationRepository) {
        this.activityAIService = activityAIService;
        this.recommendationRepository = recommendationRepository;
    }

    /**
     * Consumes messages from the dynamically resolved queue.
     */
    @RabbitListener(queues = "${rabbitmq.queue}")
    public void processActivityMessage(Activity activity) {
        log.info("Received activity for processing: {}",activity.getId());
//        log.info("Generated Recommendation: {}",activityAIService.generateRecommendation(activity));
        Recommendation recommendation =  activityAIService.generateRecommendation(activity);
        recommendationRepository.save(recommendation);
    }
}
