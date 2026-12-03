package com.axiom.edumanage.controller;
import com.axiom.edumanage.service.*;import com.axiom.edumanage.dto.PageDto;import org.springframework.web.bind.annotation.*;import java.security.Principal;import java.util.*;
@RestController @RequestMapping("/api") public class PortalController {
 final PortalService service;final AuthService auth;public PortalController(PortalService s,AuthService a){service=s;auth=a;}
 @GetMapping("/records/{module}") public PageDto list(Principal p,@PathVariable String module,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size,@RequestParam(defaultValue="") String search,@RequestParam(defaultValue="id") String sort,@RequestParam(defaultValue="asc") String direction,@RequestParam(required=false) Long classId,@RequestParam(required=false) Long studentId,@RequestParam(required=false) String from,@RequestParam(required=false) String to){return service.list(module,auth.current(p.getName()),page,size,search,sort,direction,classId,studentId,from,to);}
 @GetMapping("/records/{module}/{id}") public Map<String,Object> get(Principal p,@PathVariable String module,@PathVariable long id){return service.get(module,id,auth.current(p.getName()));}
 @PostMapping("/records/{module}") public Map<String,Object> create(Principal p,@PathVariable String module,@RequestBody Map<String,Object> data){return service.save(module,null,data,auth.current(p.getName()));}
 @PutMapping("/records/{module}/{id}") public Map<String,Object> update(Principal p,@PathVariable String module,@PathVariable long id,@RequestBody Map<String,Object> data){return service.save(module,id,data,auth.current(p.getName()));}
 @DeleteMapping("/records/{module}/{id}") public Map<String,String> delete(Principal p,@PathVariable String module,@PathVariable long id){service.delete(module,id,auth.current(p.getName()));return Map.of("message","Record deleted");}
 @GetMapping("/dashboard") public Map<String,Object> dashboard(Principal p,@RequestParam(required=false) Long classId,@RequestParam(required=false) Long studentId,@RequestParam(required=false) String from,@RequestParam(required=false) String to){return service.dashboard(auth.current(p.getName()),classId,studentId,from,to);}

 @PostMapping("/attendance/bulk") public List<Map<String,Object>> bulk(Principal p,@RequestBody List<Map<String,Object>> rows){return service.bulkAttendance(rows,auth.current(p.getName()));}
 @GetMapping("/fee-ledger") public List<Map<String,Object>> ledger(Principal p){return service.feeLedger(auth.current(p.getName()));}
 @PostMapping("/notifications/{id}/read") public Map<String,String> read(Principal p,@PathVariable long id){service.readNotification(id,auth.current(p.getName()));return Map.of("message","Marked as read");}
}
