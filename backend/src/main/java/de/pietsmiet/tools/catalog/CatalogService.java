package de.pietsmiet.tools.catalog;

import de.pietsmiet.tools.catalog.data.CatalogEntry;
import de.pietsmiet.tools.show.data.QuestionItem;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * @author Niklas Petermeier
 * @since 08.04.2026
 */
@Service
public class CatalogService {

    private static final int DEFAULT_POINTS = 10;

    private final Object mutex = new Object();
    private final Map<String, CatalogEntry> catalogs = new HashMap<>();

    public String createCatalog(String name) {
        String trimmed = name == null ? "" : name.trim();
        if (trimmed.isEmpty()) {
            throw new IllegalArgumentException("name");
        }
        String id = UUID.randomUUID().toString();
        synchronized (mutex) {
            catalogs.put(id, new CatalogEntry(id, trimmed, new ArrayList<>()));
        }
        return id;
    }

    public List<CatalogEntry> listCatalogs() {
        synchronized (mutex) {
            return catalogs.values().stream()
                .sorted(Comparator.comparing(CatalogEntry::name, String.CASE_INSENSITIVE_ORDER))
                .map(c -> new CatalogEntry(c.id(), c.name(), List.copyOf(c.questions())))
                .toList();
        }
    }

    public Optional<CatalogEntry> getCatalog(String id) {
        synchronized (mutex) {
            CatalogEntry c = catalogs.get(id);
            if (c == null) {
                return Optional.empty();
            }
            return Optional.of(new CatalogEntry(c.id(), c.name(), List.copyOf(c.questions())));
        }
    }

    public boolean addQuestion(String catalogId, String text, String solution, Integer pointsOrNull) {
        String t = text == null ? "" : text.trim();
        String sol = solution == null ? "" : solution.trim();
        if (t.isEmpty()) {
            throw new IllegalArgumentException("text");
        }
        int pts = pointsOrNull == null ? DEFAULT_POINTS : Math.max(0, pointsOrNull);
        synchronized (mutex) {
            CatalogEntry c = catalogs.get(catalogId);
            if (c == null) {
                return false;
            }
            ArrayList<QuestionItem> next = new ArrayList<>(c.questions());
            next.add(new QuestionItem(UUID.randomUUID().toString(), t, sol, pts));
            catalogs.put(catalogId, new CatalogEntry(c.id(), c.name(), next));
            return true;
        }
    }

    public boolean updateQuestion(
        String catalogId,
        String questionId,
        String text,
        String solution,
        Integer pointsOrNull
    ) {
        String t = text == null ? "" : text.trim();
        String sol = solution == null ? "" : solution.trim();
        if (t.isEmpty()) {
            throw new IllegalArgumentException("text");
        }
        synchronized (mutex) {
            CatalogEntry c = catalogs.get(catalogId);
            if (c == null) {
                return false;
            }
            ArrayList<QuestionItem> next = new ArrayList<>();
            boolean found = false;
            for (QuestionItem q : c.questions()) {
                if (q.id().equals(questionId)) {
                    int pts = pointsOrNull == null ? q.points() : Math.max(0, pointsOrNull);
                    next.add(new QuestionItem(q.id(), t, sol, pts));
                    found = true;
                } else {
                    next.add(q);
                }
            }
            if (!found) {
                return false;
            }
            catalogs.put(catalogId, new CatalogEntry(c.id(), c.name(), next));
            return true;
        }
    }

    public boolean deleteQuestion(String catalogId, String questionId) {
        synchronized (mutex) {
            CatalogEntry c = catalogs.get(catalogId);
            if (c == null) {
                return false;
            }
            ArrayList<QuestionItem> next = new ArrayList<>();
            boolean removed = false;
            for (QuestionItem q : c.questions()) {
                if (q.id().equals(questionId)) {
                    removed = true;
                } else {
                    next.add(q);
                }
            }
            if (!removed) {
                return false;
            }
            catalogs.put(catalogId, new CatalogEntry(c.id(), c.name(), next));
            return true;
        }
    }

    public boolean reorderQuestions(String catalogId, List<String> orderedIds) {
        if (orderedIds == null || orderedIds.isEmpty()) {
            throw new IllegalArgumentException("orderedIds");
        }
        synchronized (mutex) {
            CatalogEntry c = catalogs.get(catalogId);
            if (c == null) {
                return false;
            }
            Map<String, QuestionItem> byId = new HashMap<>();
            for (QuestionItem q : c.questions()) {
                byId.put(q.id(), q);
            }
            if (new HashSet<>(orderedIds).size() != orderedIds.size()) {
                return false;
            }
            if (byId.size() != orderedIds.size()) {
                return false;
            }
            for (String id : orderedIds) {
                if (!byId.containsKey(id)) {
                    return false;
                }
            }
            ArrayList<QuestionItem> next = new ArrayList<>();
            for (String id : orderedIds) {
                next.add(byId.get(id));
            }
            catalogs.put(catalogId, new CatalogEntry(c.id(), c.name(), next));
            return true;
        }
    }

    public boolean deleteCatalog(String catalogId) {
        synchronized (mutex) {
            return catalogs.remove(catalogId) != null;
        }
    }

    public List<QuestionItem> copyQuestionsForShow(String catalogId) {
        if (catalogId == null || catalogId.isBlank()) {
            return List.of();
        }
        synchronized (mutex) {
            CatalogEntry c = catalogs.get(catalogId.trim());
            if (c == null) {
                return List.of();
            }
            return c.questions().stream()
                .map(q -> new QuestionItem(
                    q.id(),
                    q.text(),
                    q.solution(),
                    q.points()
                ))
                .toList();
        }
    }
}
