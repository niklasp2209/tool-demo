package de.pietsmiet.tools.catalog.data;

import de.pietsmiet.tools.show.data.QuestionItem;

import java.util.List;

/**
 * @author Niklas Petermeier
 * @since 08.04.2026
 */
public record CatalogEntry(String id, String name, List<QuestionItem> questions) {

}
