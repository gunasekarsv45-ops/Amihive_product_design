package ecommerce_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import ecommerce_backend.dto.ApiResponse;
import ecommerce_backend.dto.VariantKpiResponse;
import ecommerce_backend.service.VariantKpiService;

@RestController
@RequestMapping("/api/admin/variant-attributes")
public class VariantKpiController {

    private final VariantKpiService variantKpiService;

    public VariantKpiController(VariantKpiService variantKpiService) {
        this.variantKpiService = variantKpiService;
    }

    @GetMapping("/kpis")
    public ResponseEntity<ApiResponse<VariantKpiResponse>> getKpis() {

        VariantKpiResponse kpis = variantKpiService.getKpis();

        ApiResponse<VariantKpiResponse> response = new ApiResponse<>(
            true,
            "Variant KPIs fetched successfully",
            kpis,
            null
        );

        return ResponseEntity.ok(response);
    }
}