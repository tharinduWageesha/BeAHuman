package com.beahuman.detector;

import com.beahuman.dto.DetectionRequest;
import com.beahuman.dto.DetectionResponse;

public interface DetectionService {
    DetectionResponse analyze(DetectionRequest request);
}
