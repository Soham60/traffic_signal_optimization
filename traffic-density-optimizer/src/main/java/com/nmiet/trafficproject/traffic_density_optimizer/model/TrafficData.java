package com.nmiet.trafficproject.traffic_density_optimizer.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;

@Entity
public class TrafficData {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; // auto-increment primary key

    private String locationName;
    private String videoFileName;
    private int vehicleCount;
    private double avgDensity;
    private String analyzedAt;
    private int suggestedGreenTime;

    public TrafficData() {}

    public TrafficData(String locationName, String videoFileName, int vehicleCount,double avgDensity, String analyzedAt, int suggestedGreenTime) {
        this.locationName = locationName;
        this.videoFileName = videoFileName;
        this.vehicleCount = vehicleCount;
        this.avgDensity = avgDensity;
        this.analyzedAt = analyzedAt;
        this.suggestedGreenTime = suggestedGreenTime;
    }

    // getters & setters...
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getLocationName() { return locationName; }
    public void setLocationName(String locationName) { this.locationName = locationName; }

    public String getVideoFileName() { return videoFileName; }
    public void setVideoFileName(String videoFileName) { this.videoFileName = videoFileName; }

    public int getVehicleCount() { return vehicleCount; }
    public void setVehicleCount(int vehicleCount) { this.vehicleCount = vehicleCount; }

    public double getAvgDensity() { return avgDensity; }
    public void setAvgDensity(double avgDensity) { this.avgDensity = avgDensity; }

    public String getAnalyzedAt() { return analyzedAt; }
    public void setAnalyzedAt(String analyzedAt) { this.analyzedAt = analyzedAt; }

    public int getSuggestedGreenTime() { return suggestedGreenTime; }
    public void setSuggestedGreenTime(int suggestedGreenTime) { this.suggestedGreenTime = suggestedGreenTime; }
}
