package de.pietsmiet.tools.config;

import de.pietsmiet.tools.show.ShowWatchWebSocketHandler;
import de.pietsmiet.tools.show.ShowWebSocketHandler;
import java.util.Arrays;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

/**
 * @author Niklas Petermeier
 * @since 08.04.2026
 */
@Configuration
@EnableWebSocket
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketConfigurer {

    private final ShowWebSocketHandler showWebSocketHandler;
    private final WebSocketAuthHandshakeInterceptor webSocketAuthHandshakeInterceptor;
    private final ShowWatchWebSocketHandler showWatchWebSocketHandler;
    private final ShowWatchHandshakeInterceptor showWatchHandshakeInterceptor;

    @Value("${app.websocket.allowed-origin-patterns:http://localhost:*,http://127.0.0.1:*}")
    private String allowedOriginPatterns;

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        String[] patterns = Arrays.stream(allowedOriginPatterns.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toArray(String[]::new);
        registry.addHandler(showWebSocketHandler, "/ws/show")
            .addInterceptors(webSocketAuthHandshakeInterceptor)
            .setAllowedOriginPatterns(patterns);
        registry.addHandler(showWatchWebSocketHandler, "/ws/show-watch")
            .addInterceptors(showWatchHandshakeInterceptor)
            .setAllowedOriginPatterns(patterns);
    }
}
