package com.nmiet.trafficproject.traffic_density_optimizer.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        registry.addResourceHandler("/annotated/**")
                .addResourceLocations("file:C:/Users/Soham Sheth/OneDrive/Desktop/traffic_density_analysis_using_AI/AI_density_analysis/annotated/");
    }
}