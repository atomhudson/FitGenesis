package com.FitGensis.activityservice.services;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import com.FitGensis.activityservice.models.Activity;
import com.FitGensis.activityservice.dto.ActivityRequest;
import org.springframework.beans.factory.annotation.Value;
import com.FitGensis.activityservice.dto.ActivityResponse;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import com.FitGensis.activityservice.repository.ActivityRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ActivityService {

    private static final Logger log = LoggerFactory.getLogger(ActivityService.class);

    @Value("${rabbitmq.exchange.name}")
    private String exchangeName;
    @Value(("${rabbitmq.routing.key}"))
    private String routingKey;

    private final ActivityRepository activityRepository;
    private final UserValidationService userValidationService;
    private final RabbitTemplate rabbitTemplate;

    public ActivityService(ActivityRepository activityRepository, UserValidationService userValidationService, RabbitTemplate rabbitTemplate) {
        this.activityRepository = activityRepository;
        this.userValidationService = userValidationService;
        this.rabbitTemplate = rabbitTemplate;
    }

    public ActivityResponse trackActivity(ActivityRequest request) {
        log.info("Tracking activity for userId: {}", request.getUserId());
        // Validate user
        if (!userValidationService.validateUser(request.getUserId())) {
            log.warn("Invalid user attempted to track activity: {}", request.getUserId());
            throw new RuntimeException("Invalid user: " + request.getUserId());
        }

        // Map request to Activity model
        Activity activity = new Activity();
        activity.setUserId(request.getUserId());
        activity.setType(request.getType());
        activity.setDuration(request.getDuration());
        activity.setCaloriesBurned(request.getCaloriesBurned());
        activity.setStartTime(request.getStartTime());
        activity.setAdditionalMetrics(request.getAdditionalMetrics());
        // Save to DB
        Activity savedActivity = activityRepository.save(activity);

        log.debug("Saved activity to DB: {}", savedActivity);
        // Publish to RabbitMQ
        try {
            rabbitTemplate.convertAndSend(exchangeName, routingKey, savedActivity);
            log.info("Published activity to exchange [{}] with routing key [{}]", exchangeName, routingKey);
        } catch (Exception e) {
            log.error("Failed to publish activity to RabbitMQ. Reason: {}", e.getMessage(), e);
        }

        return mapToResponse(savedActivity);
    }

    public List<ActivityResponse> getUserActivities(String userId) {
        List<Activity> activities = activityRepository.findByUserId(userId);
        return activities
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private ActivityResponse mapToResponse(Activity activity) {
        ActivityResponse activityResponse = new ActivityResponse();
        activityResponse.setId(activity.getId());
        activityResponse.setUserId(activity.getUserId());
        activityResponse.setType(activity.getType());
        activityResponse.setDuration(activity.getDuration());
        activityResponse.setStartTime(activity.getStartTime());
        activityResponse.setCaloriesBurned(activity.getCaloriesBurned());
        activityResponse.setAdditionalMetrics(activity.getAdditionalMetrics());
        activityResponse.setCreatedAt(activity.getCreatedAt());
        activityResponse.setUpdatedAt(activity.getUpdatedAt());
        return activityResponse;
    }

    public ActivityResponse getActivityById(String activityId) {
        return activityRepository.findById(activityId)
                .map(this::mapToResponse)
                .orElseThrow(() -> new RuntimeException("Activity not found with id " + activityId));
    }
}
