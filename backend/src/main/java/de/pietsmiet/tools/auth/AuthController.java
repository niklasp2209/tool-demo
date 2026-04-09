package de.pietsmiet.tools.auth;

import de.pietsmiet.tools.config.AppAccessProperties;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * @author Niklas Petermeier
 * @since 08.04.2026
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AppAccessProperties appAccess;

    @PostMapping("/login")
    public ResponseEntity<Void> login(@RequestBody LoginRequest body, HttpSession session) {
        String provided = body.password() != null ? body.password() : "";
        if (!appAccess.password().equals(provided)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        session.setAttribute(SessionAuthInterceptor.SESSION_AUTHENTICATED, Boolean.TRUE);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/status")
    public AuthStatusResponse status(HttpSession session) {
        Boolean ok = (Boolean) session.getAttribute(SessionAuthInterceptor.SESSION_AUTHENTICATED);
        return new AuthStatusResponse(Boolean.TRUE.equals(ok));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.noContent().build();
    }
}
