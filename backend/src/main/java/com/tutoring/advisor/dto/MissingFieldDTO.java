package com.tutoring.advisor.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MissingFieldDTO {
    
    private List<String> fields;
    private int total;
    private int collected;
}
