package com.axiom.edumanage.dto;
import java.util.*;
public record PageDto(List<Map<String,Object>> items,long total,int page,int size) {}
