package de.pietsmiet.tools.show.data;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * @author Niklas Petermeier
 * @since 08.04.2026
 */
public record ShowState(
    String showId,
    Map<String, Integer> scores,
    boolean buzzerOpen,
    Integer timerSeconds,
    Integer timerTotalSeconds,
    boolean timerRunning,
    String buzzerWinner,
    boolean showEnded,
    List<QuestionItem> questions,
    int currentQuestionIndex,
    boolean solutionRevealed,
    long buzzerLockUntilMillis,
    long lastBuzzAtMillis,
    String lastBuzzLabel,
    LastScoreChange lastScoreChange
) {

    public static ShowState initialWithQuestions(String showId, List<QuestionItem> questions) {
        return new ShowState(
            showId,
            Map.copyOf(new LinkedHashMap<>()),
            false,
            null,
            null,
            false,
            null,
            false,
            List.copyOf(questions),
            -1,
            false,
            0L,
            0L,
            "",
            null
        );
    }

    public ShowState withScores(Map<String, Integer> scores) {
        return new ShowState(
            showId,
            Map.copyOf(scores),
            buzzerOpen,
            timerSeconds,
            timerTotalSeconds,
            timerRunning,
            buzzerWinner,
            showEnded,
            questions,
            currentQuestionIndex,
            solutionRevealed,
            buzzerLockUntilMillis,
            lastBuzzAtMillis,
            lastBuzzLabel,
            lastScoreChange
        );
    }

    public ShowState withBuzzerOpen(boolean open, String winner) {
        long resetBuzzAt = open ? 0L : lastBuzzAtMillis;
        String resetLabel = open ? "" : lastBuzzLabel;
        return new ShowState(
            showId,
            scores,
            open,
            timerSeconds,
            timerTotalSeconds,
            timerRunning,
            winner,
            showEnded,
            questions,
            currentQuestionIndex,
            solutionRevealed,
            buzzerLockUntilMillis,
            resetBuzzAt,
            resetLabel,
            lastScoreChange
        );
    }

    public ShowState withTimer(Integer seconds, boolean running, Integer total) {
        return new ShowState(
            showId,
            scores,
            buzzerOpen,
            seconds,
            total,
            running,
            buzzerWinner,
            showEnded,
            questions,
            currentQuestionIndex,
            solutionRevealed,
            buzzerLockUntilMillis,
            lastBuzzAtMillis,
            lastBuzzLabel,
            lastScoreChange
        );
    }

    public ShowState withBuzzerWinner(String winner) {
        return new ShowState(
            showId,
            scores,
            buzzerOpen,
            timerSeconds,
            timerTotalSeconds,
            timerRunning,
            winner,
            showEnded,
            questions,
            currentQuestionIndex,
            solutionRevealed,
            buzzerLockUntilMillis,
            lastBuzzAtMillis,
            lastBuzzLabel,
            lastScoreChange
        );
    }

    public ShowState withLastBuzzStamp(long atMillis, String label) {
        return new ShowState(
            showId,
            scores,
            buzzerOpen,
            timerSeconds,
            timerTotalSeconds,
            timerRunning,
            buzzerWinner,
            showEnded,
            questions,
            currentQuestionIndex,
            solutionRevealed,
            buzzerLockUntilMillis,
            atMillis,
            label == null ? "" : label,
            lastScoreChange
        );
    }

    public ShowState withBuzzerLockUntil(long untilMillis) {
        return new ShowState(
            showId,
            scores,
            buzzerOpen,
            timerSeconds,
            timerTotalSeconds,
            timerRunning,
            buzzerWinner,
            showEnded,
            questions,
            currentQuestionIndex,
            solutionRevealed,
            untilMillis,
            lastBuzzAtMillis,
            lastBuzzLabel,
            lastScoreChange
        );
    }

    public ShowState withShowEnded(boolean ended) {
        return new ShowState(
            showId,
            scores,
            buzzerOpen,
            timerSeconds,
            timerTotalSeconds,
            false,
            buzzerWinner,
            ended,
            questions,
            currentQuestionIndex,
            solutionRevealed,
            buzzerLockUntilMillis,
            lastBuzzAtMillis,
            lastBuzzLabel,
            lastScoreChange
        );
    }

    public ShowState withSolutionRevealed(boolean revealed) {
        return new ShowState(
            showId,
            scores,
            buzzerOpen,
            timerSeconds,
            timerTotalSeconds,
            timerRunning,
            buzzerWinner,
            showEnded,
            questions,
            currentQuestionIndex,
            revealed,
            buzzerLockUntilMillis,
            lastBuzzAtMillis,
            lastBuzzLabel,
            lastScoreChange
        );
    }

    public ShowState withLastScoreChange(LastScoreChange change) {
        return new ShowState(
            showId,
            scores,
            buzzerOpen,
            timerSeconds,
            timerTotalSeconds,
            timerRunning,
            buzzerWinner,
            showEnded,
            questions,
            currentQuestionIndex,
            solutionRevealed,
            buzzerLockUntilMillis,
            lastBuzzAtMillis,
            lastBuzzLabel,
            change
        );
    }

    public ShowState withScoresAndUndo(Map<String, Integer> scores, LastScoreChange undo) {
        return new ShowState(
            showId,
            Map.copyOf(scores),
            buzzerOpen,
            timerSeconds,
            timerTotalSeconds,
            timerRunning,
            buzzerWinner,
            showEnded,
            questions,
            currentQuestionIndex,
            solutionRevealed,
            buzzerLockUntilMillis,
            lastBuzzAtMillis,
            lastBuzzLabel,
            undo
        );
    }

    public ShowState nextQuestionOrSame() {
        int next = currentQuestionIndex + 1;
        if (questions.isEmpty() || next < 0 || next >= questions.size()) {
            return this;
        }
        return new ShowState(
            showId,
            scores,
            buzzerOpen,
            timerSeconds,
            timerTotalSeconds,
            timerRunning,
            buzzerWinner,
            showEnded,
            questions,
            next,
            false,
            buzzerLockUntilMillis,
            lastBuzzAtMillis,
            lastBuzzLabel,
            null
        );
    }
}
