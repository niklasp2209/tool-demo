package de.pietsmiet.tools.show;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import de.pietsmiet.tools.catalog.CatalogService;
import de.pietsmiet.tools.session.SessionRoleController;
import de.pietsmiet.tools.show.data.LastScoreChange;
import de.pietsmiet.tools.show.data.QuestionItem;
import de.pietsmiet.tools.show.data.ShowId;
import de.pietsmiet.tools.show.data.ShowState;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

import java.io.IOException;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * @author Niklas Petermeier
 * @since 08.04.2026
 */
@Service
@RequiredArgsConstructor
public class ShowService {

    public static final String WS_SHOW_ID_ATTR = "wsShowId";
    public static final String WS_WATCH_ONLY_ATTR = "wsWatchOnly";

    private static final int MAX_PLAYER_NAME_LEN = 48;
    private static final long DOUBLE_BUZZ_MS = 400;

    private final Object mutex = new Object();
    private final Map<String, ShowState> states = new HashMap<>();
    private final Map<String, Set<WebSocketSession>> sessionsByShow = new HashMap<>();
    private final ObjectMapper objectMapper;
    private final CatalogService catalogService;

    public boolean createShow(String rawShowId, String catalogId) {
        String id = ShowId.normalize(rawShowId);
        synchronized (mutex) {
            ShowState existing = states.get(id);
            if (existing != null && !existing.showEnded()) {
                return false;
            }
            List<QuestionItem> qs = catalogService.copyQuestionsForShow(catalogId);
            ShowState fresh = ShowState.initialWithQuestions(id, qs);
            states.put(id, fresh);
            sessionsByShow.computeIfAbsent(id, k -> ConcurrentHashMap.newKeySet());
            broadcastUnsafe(id, fresh);
            return true;
        }
    }

    public boolean showExists(String rawShowId) {
        String id = ShowId.normalize(rawShowId);
        synchronized (mutex) {
            return states.containsKey(id);
        }
    }

    public List<String> listShowIds() {
        synchronized (mutex) {
            ArrayList<String> list = new ArrayList<>();
            for (Map.Entry<String, ShowState> e : states.entrySet()) {
                if (!e.getValue().showEnded()) {
                    list.add(e.getKey());
                }
            }
            Collections.sort(list);
            return list;
        }
    }

    public boolean endShow(String rawShowId) {
        String id = ShowId.normalize(rawShowId);
        synchronized (mutex) {
            ShowState state = states.get(id);
            if (state == null || state.showEnded()) {
                return false;
            }
            ShowState ended = state
                .withTimer(state.timerSeconds(), false, state.timerTotalSeconds())
                .withShowEnded(true);
            states.put(id, ended);
            broadcastUnsafe(id, ended);
            return true;
        }
    }

    public void registerSession(WebSocketSession session, String showId) {
        synchronized (mutex) {
            ShowState state = states.get(showId);
            if (state == null) {
                return;
            }
            sessionsByShow.computeIfAbsent(showId, k -> ConcurrentHashMap.newKeySet()).add(session);
            session.getAttributes().put(WS_SHOW_ID_ATTR, showId);
            session.getAttributes().put(WS_WATCH_ONLY_ATTR, Boolean.FALSE);
            broadcastUnsafe(showId, state);
        }
    }

    public void registerWatchSession(WebSocketSession session, String showId) {
        synchronized (mutex) {
            ShowState state = states.get(showId);
            if (state == null) {
                return;
            }
            sessionsByShow.computeIfAbsent(showId, k -> ConcurrentHashMap.newKeySet()).add(session);
            session.getAttributes().put(WS_SHOW_ID_ATTR, showId);
            session.getAttributes().put(WS_WATCH_ONLY_ATTR, Boolean.TRUE);
            broadcastUnsafe(showId, state);
        }
    }

    public void unregisterSession(WebSocketSession session) {
        synchronized (mutex) {
            String showId = (String) session.getAttributes().get(WS_SHOW_ID_ATTR);
            if (showId == null) {
                return;
            }
            Set<WebSocketSession> set = sessionsByShow.get(showId);
            if (set != null) {
                set.remove(session);
            }
        }
    }

    public void tickAllTimers() {
        synchronized (mutex) {
            for (String showId : new ArrayList<>(states.keySet())) {
                ShowState state = states.get(showId);
                if (state == null
                    || state.showEnded()
                    || !state.timerRunning()
                    || state.timerSeconds() == null) {
                    continue;
                }
                int next = state.timerSeconds() - 1;
                ShowState updated;
                Integer tot = state.timerTotalSeconds();
                if (next <= 0) {
                    updated = state.withTimer(0, false, tot);
                } else {
                    updated = state.withTimer(next, true, tot);
                }
                states.put(showId, updated);
                broadcastUnsafe(showId, updated);
            }
        }
    }

    public void handleIncomingMessage(WebSocketSession ws, JsonNode root, HttpSession httpSession) {
        if (Boolean.TRUE.equals(ws.getAttributes().get(WS_WATCH_ONLY_ATTR))) {
            return;
        }
        String showId = (String) ws.getAttributes().get(WS_SHOW_ID_ATTR);
        if (showId == null) {
            return;
        }
        synchronized (mutex) {
            ShowState state = states.get(showId);
            if (state == null) {
                return;
            }
            if (!"command".equals(root.path("type").asText())) {
                return;
            }
            String action = root.path("action").asText();
            String role = httpSession != null
                ? (String) httpSession.getAttribute(SessionRoleController.ROLE_ATTRIBUTE)
                : null;
            if (state.showEnded() && !"admin".equals(role)) {
                return;
            }
            if ("buzz".equals(action)) {
                if (!"player".equals(role)) {
                    return;
                }
                ShowState next = applyBuzz(state, root);
                if (next != state) {
                    states.put(showId, next);
                    broadcastUnsafe(showId, next);
                }
                return;
            }
            if ("registerPlayer".equals(action)) {
                if (!"player".equals(role)) {
                    return;
                }
                ShowState next = applyRegisterPlayer(state, root);
                if (next != state) {
                    states.put(showId, next);
                    broadcastUnsafe(showId, next);
                }
                return;
            }
            if (!"admin".equals(role)) {
                return;
            }
            if (state.showEnded()) {
                return;
            }
            ShowState next = applyAdminCommand(state, root);
            if (next != null) {
                states.put(showId, next);
                broadcastUnsafe(showId, next);
            }
        }
    }

    private ShowState applyRegisterPlayer(ShowState state, JsonNode root) {
        if (state.showEnded()) {
            return state;
        }
        String name = root.path("name").asText("").trim();
        if (name.isEmpty() || name.length() > MAX_PLAYER_NAME_LEN) {
            return state;
        }
        Map<String, Integer> next = new LinkedHashMap<>(state.scores());
        if (next.containsKey(name)) {
            return state;
        }
        next.put(name, 0);
        return state.withScores(next);
    }

    private ShowState applyBuzz(ShowState state, JsonNode root) {
        if (state.showEnded() || !state.buzzerOpen() || state.buzzerWinner() != null) {
            return state;
        }
        long now = System.currentTimeMillis();
        if (now < state.buzzerLockUntilMillis()) {
            return state;
        }
        String label = root.path("label").asText("").trim();
        if (label.isEmpty()) {
            label = "Spieler";
        }
        if (label.equals(state.lastBuzzLabel())
            && now - state.lastBuzzAtMillis() < DOUBLE_BUZZ_MS) {
            return state;
        }
        Map<String, Integer> sc = new LinkedHashMap<>(state.scores());
        sc.putIfAbsent(label, 0);
        ShowState withScores = state.withScores(sc);
        ShowState withWinner = withScores.withBuzzerWinner(label).withLastBuzzStamp(now, label);
        if (withWinner.timerRunning()
            && withWinner.timerSeconds() != null
            && withWinner.timerSeconds() > 0) {
            return withWinner.withTimer(
                withWinner.timerSeconds(),
                false,
                withWinner.timerTotalSeconds()
            );
        }
        return withWinner;
    }

    private ShowState applyAdminCommand(ShowState state, JsonNode root) {
        String action = root.path("action").asText();
        return switch (action) {
            case "addScore" -> {
                String player = root.path("player").asText("");
                if (player.isEmpty()) {
                    player = root.path("team").asText("");
                }
                int delta = root.path("delta").asInt(1);
                Map<String, Integer> next = new LinkedHashMap<>(state.scores());
                if (!next.containsKey(player)) {
                    yield state;
                }
                int prev = next.get(player);
                next.merge(player, delta, Integer::sum);
                yield state.withScoresAndUndo(next, new LastScoreChange(player, prev));
            }
            case "awardQuestionPoints" -> {
                String player = root.path("player").asText("").trim();
                int idx = state.currentQuestionIndex();
                if (player.isEmpty() || idx < 0 || idx >= state.questions().size()) {
                    yield state;
                }
                int pts = Math.max(0, state.questions().get(idx).points());
                Map<String, Integer> next = new LinkedHashMap<>(state.scores());
                if (!next.containsKey(player)) {
                    yield state;
                }
                int prev = next.get(player);
                next.merge(player, pts, Integer::sum);
                yield state.withScoresAndUndo(next, new LastScoreChange(player, prev));
            }
            case "undoLastScore" -> {
                LastScoreChange u = state.lastScoreChange();
                if (u == null) {
                    yield state;
                }
                Map<String, Integer> next = new LinkedHashMap<>(state.scores());
                next.put(u.player(), u.previousTotal());
                yield state.withScoresAndUndo(next, null);
            }
            case "wrongAnswerLockout" -> {
                int sec = Math.max(1, Math.min(120, root.path("seconds").asInt(5)));
                yield state.withBuzzerLockUntil(System.currentTimeMillis() + sec * 1000L);
            }
            case "setBuzzerOpen" -> {
                boolean open = root.path("open").asBoolean();
                yield state.withBuzzerOpen(open, open ? null : state.buzzerWinner());
            }
            case "clearBuzzerWinner" -> state.withBuzzerWinner(null);
            case "setTimer" -> {
                int sec = Math.max(0, root.path("seconds").asInt(0));
                boolean running = root.path("running").asBoolean(false);
                Integer total = running ? sec : state.timerTotalSeconds();
                yield state.withTimer(sec, running, total);
            }
            case "stopTimer" -> state.withTimer(state.timerSeconds(), false, state.timerTotalSeconds());
            case "resumeTimer" -> {
                if (state.timerSeconds() == null || state.timerSeconds() <= 0) {
                    yield state;
                }
                yield state.withTimer(state.timerSeconds(), true, state.timerTotalSeconds());
            }
            case "clearTimer" -> state.withTimer(null, false, null);
            case "revealSolution" -> {
                if (state.currentQuestionIndex() < 0
                    || state.currentQuestionIndex() >= state.questions().size()) {
                    yield state;
                }
                yield state.withSolutionRevealed(true);
            }
            case "nextQuestion" -> state.nextQuestionOrSame().withTimer(null, false, null);
            default -> null;
        };
    }

    private void broadcastUnsafe(String showId, ShowState state) {
        try {
            String json = objectMapper.writeValueAsString(Map.of(
                "type", "SHOW_STATE",
                "payload", state
            ));
            TextMessage tm = new TextMessage(json);
            Set<WebSocketSession> sessions = sessionsByShow.get(showId);
            if (sessions == null) {
                return;
            }
            sessions.removeIf(s -> !s.isOpen());
            for (WebSocketSession s : sessions) {
                try {
                    s.sendMessage(tm);
                } catch (IOException e) {
                    sessions.remove(s);
                }
            }
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }
}
