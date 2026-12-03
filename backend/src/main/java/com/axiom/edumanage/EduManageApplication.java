package com.axiom.edumanage;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
@SpringBootApplication(exclude=org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration.class) public class EduManageApplication { public static void main(String[] args){ SpringApplication.run(EduManageApplication.class,args); } }
