package de.pietsmiet.tools.show;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * @author Niklas Petermeier
 * @since 08.04.2026
 */
@RestController
@RequestMapping("/api/shows")
@RequiredArgsConstructor
public class ShowController {

    private final ShowService showService;

    @PostMapping
    public ResponseEntity<Void> create(@RequestBody CreateShowRequest body) {
        try {
            if (showService.createShow(body.showId(), body.catalogId())) {
                return ResponseEntity.status(HttpStatus.CREATED).build();
            }
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping
    public ShowsResponse list() {
        return new ShowsResponse(showService.listShowIds());
    }

    @DeleteMapping("/{showId}")
    public ResponseEntity<Void> endShow(@PathVariable String showId) {
        try {
            if (showService.endShow(showId)) {
                return ResponseEntity.noContent().build();
            }
            return ResponseEntity.notFound().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    public record CreateShowRequest(String showId, String catalogId) {

    }

    public record ShowsResponse(java.util.List<String> shows) {

    }
}
