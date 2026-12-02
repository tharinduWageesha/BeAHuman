package com.beahuman.humanizer;

import com.beahuman.dto.HumanizationRequest;
import com.beahuman.dto.HumanizationResponse;

public interface HumanizationService {
    HumanizationResponse humanize(HumanizationRequest request);
    boolean isAvailable();
    String getEngineName();
}
