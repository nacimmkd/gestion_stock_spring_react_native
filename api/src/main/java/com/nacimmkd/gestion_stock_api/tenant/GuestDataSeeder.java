package com.nacimmkd.gestion_stock_api.tenant;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;

@Component
@RequiredArgsConstructor
public class GuestDataSeeder {

    private static final Map<String, List<String>> CATALOG = Map.of(
            "Informatique", List.of("Clavier", "Souris", "Écran", "Webcam", "Casque",
                    "Clé USB", "Disque SSD", "Routeur", "Câble HDMI", "Imprimante"),
            "Bureau", List.of("Cahier", "Stylo", "Classeur", "Agrafeuse", "Trombones",
                    "Surligneur", "Enveloppes", "Ciseaux", "Post-it", "Ramette A4"),
            "Mobilier", List.of("Chaise", "Bureau", "Étagère", "Armoire", "Lampe",
                    "Caisson", "Table", "Tabouret", "Tableau blanc", "Porte-manteau"),
            "Entretien", List.of("Savon", "Éponge", "Balai", "Serpillière", "Sacs poubelle",
                    "Désinfectant", "Essuie-tout", "Gants", "Seau", "Lingettes"),
            "Outillage", List.of("Marteau", "Tournevis", "Pince", "Perceuse", "Mètre",
                    "Clé anglaise", "Scie", "Niveau", "Vis", "Cutter"));

    private final JdbcTemplate jdbc;

    public void seedFor(UUID tenantId) {
        var random = ThreadLocalRandom.current();
        int number = 1;

        for (var entry : CATALOG.entrySet()) {
            var categoryId = UUID.randomUUID();
            jdbc.update("INSERT INTO categories (id, tenant_id, name) VALUES (?, ?, ?)",
                    categoryId, tenantId, entry.getKey());

            for (var product : entry.getValue()) {
                int currentNumber = number++;
                jdbc.update("""
                        INSERT INTO products (id, tenant_id, category_id, name, reference, barcode,
                                              quantity, alert_threshold, created_at, updated_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, now(), now())""",
                        UUID.randomUUID(), tenantId, categoryId, product,
                        "REF-%03d".formatted(currentNumber),
                        "300000000%04d".formatted(currentNumber),
                        random.nextInt(0, 20), 10);
            }
        }
    }
}