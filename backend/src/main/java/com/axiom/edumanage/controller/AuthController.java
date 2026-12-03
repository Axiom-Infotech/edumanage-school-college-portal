package com.axiom.edumanage.controller;
import com.axiom.edumanage.service.AuthService;import com.axiom.edumanage.dto.AuthDtos.*;
import org.springframework.web.bind.annotation.*;import jakarta.validation.Valid;import java.security.Principal;import java.util.Map;
@RestController @RequestMapping("/api/auth") public class AuthController {
 private final AuthService service; public AuthController(AuthService s){service=s;}
 @PostMapping("/login") public Session login(@Valid @RequestBody Login d){return service.login(d);}
 @PostMapping("/register") public Map<String,String> register(@Valid @RequestBody Register d){service.register(d);return Map.of("message","Registration received. Your institution administrator must activate and link your account.");}
 @GetMapping("/me") public Account me(Principal p){return service.account(service.current(p.getName()));}
 @PostMapping("/password") public Map<String,String> password(Principal p,@Valid @RequestBody Password d){service.password(p.getName(),d);return Map.of("message","Password changed");}
}
