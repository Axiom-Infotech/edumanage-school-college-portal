package com.axiom.edumanage.repository;
import org.springframework.stereotype.Repository;import org.springframework.jdbc.core.JdbcTemplate;import java.util.*;
@Repository public class RecordRepository {
 private final JdbcTemplate jdbc;public JdbcTemplate jdbc(){return jdbc;}public RecordRepository(JdbcTemplate j){jdbc=j;}
 public List<Map<String,Object>> query(String sql,Object... args){return jdbc.queryForList(sql,args);}
 public long count(String sql,Object... args){return jdbc.queryForObject(sql,Long.class,args);}
}
