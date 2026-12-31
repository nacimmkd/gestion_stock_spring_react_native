package com.nacimmkd.gestion_stock_api.categories;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
        @NotBlank @Size(max = 255) String name
) {
    public CategoryRequest {
        if (name != null) {
            name = name.strip();
        }
    }
}
