package de.pietsmiet.tools.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * @author Niklas Petermeier
 * @since 08.04.2026
 */
@ConfigurationProperties(prefix = "app.access")
public record AppAccessProperties(String password) {

}
