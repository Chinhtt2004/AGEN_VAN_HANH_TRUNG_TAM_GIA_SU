package com.tutoring.advisor.model;

public enum LearningFormat {
    ONLINE("Online"),
    OFFLINE("Offline"),
    HYBRID("Hybrid");
    
    private final String display;
    
    LearningFormat(String display) {
        this.display = display;
    }
    
    public String getDisplay() {
        return display;
    }
}
