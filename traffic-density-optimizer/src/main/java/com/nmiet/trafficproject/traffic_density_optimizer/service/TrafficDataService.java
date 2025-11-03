package com.nmiet.trafficproject.traffic_density_optimizer.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.nmiet.trafficproject.traffic_density_optimizer.model.TrafficData;
import com.nmiet.trafficproject.traffic_density_optimizer.repository.TrafficDataRepository;
import java.util.List;

@Service
public class TrafficDataService {

    @Autowired
    private TrafficDataRepository trafficDataRepository;

    // Save or update traffic data
    public TrafficData saveTrafficData(TrafficData data) {
        return trafficDataRepository.save(data);
    }

    // Get all traffic data
    public List<TrafficData> getAllTrafficData() {
        return trafficDataRepository.findAll();
    }

    // Get data by ID
    public TrafficData getTrafficDataById(Long id) {
        return trafficDataRepository.findById(id).orElse(null);
    }

    // Delete data by ID
    public void deleteTrafficData(Long id) {
        trafficDataRepository.deleteById(id);
    }
}
