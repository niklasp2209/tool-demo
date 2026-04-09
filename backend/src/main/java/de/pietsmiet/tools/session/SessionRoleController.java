package de.pietsmiet.tools.session;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * @author Niklas Petermeier
 * @since 08.04.2026
 */
@RestController
@RequestMapping("/api/session")
public class SessionRoleController {

    public static final String ROLE_ATTRIBUTE = "SHOW_ROLE";

    @PostMapping("/role")
    public ResponseEntity<Void> setRole(@RequestBody RoleRequest body, HttpSession session) {
        String r = body.role();
        if (!"admin".equals(r) && !"player".equals(r)) {
            return ResponseEntity.badRequest().build();
        }
        session.setAttribute(ROLE_ATTRIBUTE, r);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/role")
    public RoleResponse getRole(HttpSession session) {
        Object v = session.getAttribute(ROLE_ATTRIBUTE);
        if (v instanceof String s && ("admin".equals(s) || "player".equals(s))) {
            return new RoleResponse(s);
        }
        return new RoleResponse(null);
    }

    @DeleteMapping("/role")
    public ResponseEntity<Void> clearRole(HttpSession session) {
        session.removeAttribute(ROLE_ATTRIBUTE);
        return ResponseEntity.noContent().build();
    }

    public record RoleRequest(String role) {

    }

    public record RoleResponse(String role) {

    }
}
