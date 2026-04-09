package de.pietsmiet.tools.show;

import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * @author Niklas Petermeier
 * @since 08.04.2026
 */
@Component
@RequiredArgsConstructor
public class ShowTimerTask {

    private final ShowService showService;

    @Scheduled(fixedRate = 1000)
    public void tick() {
        showService.tickAllTimers();
    }
}
