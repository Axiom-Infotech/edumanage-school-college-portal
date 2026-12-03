package com.axiom.edumanage.dto;
import jakarta.validation.constraints.*;
public class AuthDtos {
 public record Login(@NotBlank @Email String email,@NotBlank String password) {}
 public record Register(@NotBlank @Size(max=200) String name,@Email @NotBlank String email,@Size(min=10,max=72) String password) {}
 public record Account(Long id,String name,String email,String role) {}
 public record Session(String token,Account user) {}
 public record Password(@NotBlank String currentPassword,@Size(min=10,max=72) String newPassword) {}
}
