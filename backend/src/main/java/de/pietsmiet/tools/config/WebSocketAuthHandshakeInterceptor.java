package de.pietsmiet.tools.config;

import de.pietsmiet.tools.auth.SessionAuthInterceptor;
import de.pietsmiet.tools.show.data.ShowId;
import de.pietsmiet.tools.show.ShowService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.http.server.ServletServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;
import java.util.Map;

/**
 * @author Niklas Petermeier
 * @since 08.04.2026
 */
@Component
@RequiredArgsConstructor
public class WebSocketAuthHandshakeInterceptor implements HandshakeInterceptor {

    public static final String HTTP_SESSION_ATTR = "httpSession";

    private final ShowService showService;

    @Override
    public boolean beforeHandshake(ServerHttpRequest request, ServerHttpResponse response,
                                   WebSocketHandler wsHandler, Map<String, Object> attributes) {
        if (!(request instanceof ServletServerHttpRequest servletRequest)) {
            return false;
        }
        HttpSession session = servletRequest.getServletRequest().getSession(false);
        if (session == null || !Boolean.TRUE.equals(session.getAttribute(SessionAuthInterceptor.SESSION_AUTHENTICATED))) {
            return false;
        }
        List<String> ids = UriComponentsBuilder.fromUri(request.getURI()).build().getQueryParams().get("showId");
        if (ids == null || ids.isEmpty()) {
            return false;
        }
        String raw = ids.getFirst();
        final String showId;
        try {
            showId = ShowId.normalize(raw);
        } catch (IllegalArgumentException e) {
            return false;
        }
        if (!showService.showExists(showId)) {
            return false;
        }
        attributes.put(HTTP_SESSION_ATTR, session);
        attributes.put(ShowService.WS_SHOW_ID_ATTR, showId);
        return true;
    }

    @Override
    public void afterHandshake(ServerHttpRequest request, ServerHttpResponse response,
                               WebSocketHandler wsHandler, Exception exception) {
    }
}
