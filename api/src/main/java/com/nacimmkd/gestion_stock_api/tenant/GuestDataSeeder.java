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

        CATALOG.forEach((category, products) -> {
            var categoryId = UUID.randomUUID();
            jdbc.update("INSERT INTO categories (id, tenant_id, name) VALUES (?, ?, ?)",
                    categoryId, tenantId, category);

            for (var product : products) {
                jdbc.update("""
                        INSERT INTO products (id, tenant_id, category_id, name, quantity, price)
                        VALUES (?, ?, ?, ?, ?, ?)""",
                        UUID.randomUUID(), tenantId, categoryId, product,
                        random.nextInt(5, 100), random.nextInt(2, 200));
            }
        });
    }
}