package com.axiom.edumanage.config;
import org.springframework.boot.CommandLineRunner;import org.springframework.stereotype.Component;import org.springframework.beans.factory.annotation.Value;import org.springframework.jdbc.core.JdbcTemplate;import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;import org.springframework.core.io.ClassPathResource;import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
@Component public class Bootstrap implements CommandLineRunner {
 final JdbcTemplate jdbc;final boolean demo;final String email,password;final BCryptPasswordEncoder encoder;
 public Bootstrap(JdbcTemplate j,BCryptPasswordEncoder e,@Value("${app.demo}") boolean d,@Value("${ADMIN_EMAIL:}") String mail,@Value("${ADMIN_PASSWORD:}") String p){jdbc=j;demo=d;email=mail;password=p;encoder=e;}
 public void run(String...args){if(jdbc.queryForObject("select count(*) from users",Long.class)>0)return;if(demo){new ResourceDatabasePopulator(new ClassPathResource("demo-seed.sql")).execute(jdbc.getDataSource());}else if(!email.isBlank()&&password.length()>=12){jdbc.update("insert into users(name,email,password,role) values (?,?,?,'ADMIN')","Institution Administrator",email.toLowerCase(),encoder.encode(password));}}
}
