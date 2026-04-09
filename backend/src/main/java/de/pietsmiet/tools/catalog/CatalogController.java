package de.pietsmiet.tools.catalog;

import de.pietsmiet.tools.show.data.QuestionItem;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * @author Niklas Petermeier
 * @since 08.04.2026
 */
@RestController
@RequestMapping("/api/catalogs")
@RequiredArgsConstructor
public class CatalogController {

    private final CatalogService catalogService;

    @GetMapping
    public CatalogListResponse list() {
        List<CatalogSummary> items = catalogService.listCatalogs().stream()
            .map(c -> new CatalogSummary(c.id(), c.name(), c.questions().size()))
            .toList();
        return new CatalogListResponse(items);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CatalogDetailResponse> get(@PathVariable String id) {
        return catalogService.getCatalog(id)
            .map(c -> ResponseEntity.ok(new CatalogDetailResponse(c.id(), c.name(), c.questions())))
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<CreatedCatalogResponse> create(@RequestBody CreateCatalogRequest body) {
        try {
            String cid = catalogService.createCatalog(body.name());
            return ResponseEntity.status(HttpStatus.CREATED).body(new CreatedCatalogResponse(cid));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/{id}/questions")
    public ResponseEntity<Void> addQuestion(
        @PathVariable String id,
        @RequestBody AddQuestionRequest body
    ) {
        try {
            if (catalogService.addQuestion(id, body.text(), body.solution(), body.points())) {
                return ResponseEntity.status(HttpStatus.CREATED).build();
            }
            return ResponseEntity.notFound().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{catalogId}/questions/{questionId}")
    public ResponseEntity<Void> updateQuestion(
        @PathVariable String catalogId,
        @PathVariable String questionId,
        @RequestBody UpdateQuestionRequest body
    ) {
        try {
            if (catalogService.updateQuestion(
                catalogId,
                questionId,
                body.text(),
                body.solution(),
                body.points()
            )) {
                return ResponseEntity.noContent().build();
            }
            return ResponseEntity.notFound().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{catalogId}/questions/{questionId}")
    public ResponseEntity<Void> deleteQuestion(
        @PathVariable String catalogId,
        @PathVariable String questionId
    ) {
        if (catalogService.deleteQuestion(catalogId, questionId)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}/questions/reorder")
    public ResponseEntity<Void> reorder(
        @PathVariable String id,
        @RequestBody ReorderQuestionsRequest body
    ) {
        try {
            if (catalogService.reorderQuestions(id, body.orderedIds())) {
                return ResponseEntity.noContent().build();
            }
            return ResponseEntity.notFound().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        if (catalogService.deleteCatalog(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    public record CreateCatalogRequest(String name) {

    }

    public record AddQuestionRequest(String text, String solution, Integer points) {

    }

    public record UpdateQuestionRequest(String text, String solution, Integer points) {

    }

    public record ReorderQuestionsRequest(List<String> orderedIds) {

    }

    public record CatalogListResponse(List<CatalogSummary> catalogs) {

    }

    public record CatalogSummary(String id, String name, int questionCount) {

    }

    public record CatalogDetailResponse(String id, String name, List<QuestionItem> questions) {

    }

    public record CreatedCatalogResponse(String id) {

    }
}
