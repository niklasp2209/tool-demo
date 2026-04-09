package de.pietsmiet.tools.show;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

/**
 * @author Niklas Petermeier
 * @since 08.04.2026
 */
@Component
@RequiredArgsConstructor
public class ShowWatchWebSocketHandler extends TextWebSocketHandler {

    private final ShowService showService;

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        String showId = (String) session.getAttributes().get(ShowService.WS_SHOW_ID_ATTR);
        if (showId == null) {
            try {
                session.close(CloseStatus.BAD_DATA);
            } catch (Exception ignored) {
            }
            return;
        }
        showService.registerWatchSession(session, showId);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        showService.unregisterSession(session);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) {
        showService.unregisterSession(session);
    }
}
