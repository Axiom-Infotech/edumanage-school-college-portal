package com.axiom.edumanage.config;
import com.axiom.edumanage.security.JwtFilter;
import org.springframework.context.annotation.*; import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.cors.*; import java.util.List;
@Configuration public class SecurityConfig {
 @Bean public BCryptPasswordEncoder passwordEncoder(){return new BCryptPasswordEncoder(12);}
 @Bean public SecurityFilterChain security(HttpSecurity http,JwtFilter jwt,@Value("${app.cors-origins}") String origins)throws Exception{
  var cors=new CorsConfiguration();cors.setAllowedOrigins(List.of(origins.split(",")));cors.setAllowedMethods(List.of("GET","POST","PUT","DELETE","OPTIONS"));cors.setAllowedHeaders(List.of("Authorization","Content-Type"));
  var source=new UrlBasedCorsConfigurationSource();source.registerCorsConfiguration("/**",cors);
  return http.csrf(c->c.disable()).cors(c->c.configurationSource(source)).sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
  .authorizeHttpRequests(a->a.requestMatchers("/api/auth/login","/api/auth/register","/actuator/health","/swagger-ui/**","/swagger-ui.html","/v3/api-docs/**").permitAll().anyRequest().authenticated())
  .exceptionHandling(e->e.authenticationEntryPoint((r,s,x)->{s.setStatus(401);s.setContentType("application/json");s.getWriter().write("{\"message\":\"Authentication required\"}");}))
  .addFilterBefore(jwt,UsernamePasswordAuthenticationFilter.class).build();
 }
}
