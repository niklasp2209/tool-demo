package de.pietsmiet.tools;

import de.pietsmiet.tools.config.AppAccessProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * @author Niklas Petermeier
 * @since 08.04.2026
 */
@SpringBootApplication
@EnableScheduling
@EnableConfigurationProperties(AppAccessProperties.class)
public class PietsmietToolsApplication {

    public static void main(String[] args) {
        SpringApplication.run(PietsmietToolsApplication.class, args);
    }
}
