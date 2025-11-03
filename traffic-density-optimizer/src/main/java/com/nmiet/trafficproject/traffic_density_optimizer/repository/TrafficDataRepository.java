package com.nmiet.trafficproject.traffic_density_optimizer.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nmiet.trafficproject.traffic_density_optimizer.model.TrafficData;

public interface TrafficDataRepository extends JpaRepository<TrafficData,Long>{
  
}
