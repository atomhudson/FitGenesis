package com.FitGenesis.userservice.repository;

import com.FitGenesis.userservice.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;


@Repository
public interface UserRepository extends JpaRepository<User, String> {

    boolean existsByEmail(String email);

    @Query(value = "SELECT COUNT(*) FROM users WHERE keycloak_id = :keycloakId", nativeQuery = true)
    Long countByKeycloakId(@Param("keycloakId") String keycloakId);

    User findByEmail(String email);
}
