package com.nmiet.trafficproject.traffic_density_optimizer.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;

import com.nmiet.trafficproject.traffic_density_optimizer.model.TrafficData;
import com.nmiet.trafficproject.traffic_density_optimizer.service.TrafficDataService;

@RestController
@RequestMapping("/api/traffic")
public class TrafficDataController {

    @Autowired
    private TrafficDataService trafficDataService;

    // ✅ Added: Lane order list
    private final List<String> lanes = List.of("North", "East", "South", "West");


    private AtomicReference<String> currentLane = new AtomicReference<>("North");

    

    // ✅ Add new traffic record
    @PostMapping("/add")
public TrafficData addTrafficData(@RequestBody TrafficData data) {
    double density = (double) data.getVehicleCount() / 40.0;
    int greenTime = (int) (15 + density * 40);

    data.setAvgDensity(Math.round(density * 100.0) / 100.0);
    data.setSuggestedGreenTime(greenTime);
    data.setAnalyzedAt(java.time.LocalDateTime.now().toString());

    // ✅ Check if record exists for same lane
    List<TrafficData> existingData = trafficDataService.getAllTrafficData();
    for (TrafficData d : existingData) {
        if (d.getLocationName().equalsIgnoreCase(data.getLocationName())) {
            d.setVehicleCount(data.getVehicleCount());
            d.setAvgDensity(data.getAvgDensity());
            d.setSuggestedGreenTime(data.getSuggestedGreenTime());
            d.setAnalyzedAt(data.getAnalyzedAt());
            return trafficDataService.saveTrafficData(d); // ✅ Update
        }
    }

    // ✅ If no record exists, create new
    return trafficDataService.saveTrafficData(data);
}


    @GetMapping("/current-signal")
    public String getCurrentLane() {
        return currentLane.get();
    }

    @PostMapping("/next-lane")
    public String moveToNextLane() {
        String current = currentLane.get();
        int nextIndex = (lanes.indexOf(current) + 1) % lanes.size();
        String nextLane = lanes.get(nextIndex);
        currentLane.set(nextLane);
        return nextLane;
    }

     // ✅ NEW: Get suggested green time for a lane (default 15 sec)
   @GetMapping("/green-time/{lane}")
public int getGreenTime(@PathVariable String lane) {

    List<TrafficData> allData = trafficDataService.getAllTrafficData();

    double totalDensity = allData.stream()
            .mapToDouble(TrafficData::getAvgDensity)
            .sum();

    TrafficData currentLaneData = allData.stream()
            .filter(d -> d.getLocationName().equalsIgnoreCase(lane + " Lane"))
            .findFirst()
            .orElse(null);

    if (currentLaneData == null || totalDensity == 0) {
        return 15;
    }

    // 🔥 Proportional formula
    double Gi = (currentLaneData.getAvgDensity() / totalDensity) * 120;

    int finalTime = (int) Math.max(Gi, 15);

    // 🔥 VERY IMPORTANT: update DB so dashboard matches
    currentLaneData.setSuggestedGreenTime(finalTime);
    trafficDataService.saveTrafficData(currentLaneData);

    return finalTime;
}


    // ✅ Get all traffic records
    @GetMapping("/all")
    public List<TrafficData> getAllTrafficData() {
        return trafficDataService.getAllTrafficData();
    }

    // ✅ Get traffic data by ID
    @GetMapping("/{id}")
    public TrafficData getTrafficDataById(@PathVariable Long id) {
        return trafficDataService.getTrafficDataById(id);
    }

    // ✅ Delete traffic data by ID
    @DeleteMapping("/delete/{id}")
    public String deleteTrafficData(@PathVariable Long id) {
        trafficDataService.deleteTrafficData(id);
        return "Traffic record deleted successfully.";
    }
    // ✅ New: Combined current lane + green time endpoint
@GetMapping("/current-status")
public java.util.Map<String, Object> getCurrentSignalStatus() {
    String lane = currentLane.get();

    // Find green time for current lane
    int greenTime = getGreenTime(lane);

    java.util.Map<String, Object> response = new java.util.HashMap<>();
    response.put("lane", lane);
    response.put("greenTime", greenTime);

    return response;
}

}
