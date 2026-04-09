package de.pietsmiet.tools.show.data;

import lombok.experimental.UtilityClass;

import java.util.regex.Pattern;

/**
 * @author Niklas Petermeier
 * @since 08.04.2026
 */
@UtilityClass
public class ShowId {

    private static final Pattern PATTERN = Pattern.compile("[a-zA-Z0-9_-]{1,48}");

    public static String normalize(String raw) {
        if (raw == null) {
            throw new IllegalArgumentException("showId fehlt");
        }
        String t = raw.trim();
        if (!PATTERN.matcher(t).matches()) {
            throw new IllegalArgumentException("ungültige showId");
        }
        return t;
    }
}
