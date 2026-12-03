package com.axiom.edumanage.service;
import com.axiom.edumanage.entity.User;import com.axiom.edumanage.repository.RecordRepository;import com.axiom.edumanage.dto.PageDto;import com.axiom.edumanage.exception.ApiException;
import com.fasterxml.jackson.databind.ObjectMapper;import com.fasterxml.jackson.core.type.TypeReference;
import org.springframework.stereotype.Service;import org.springframework.core.io.ClassPathResource;import org.springframework.http.HttpStatus;import org.springframework.transaction.annotation.Transactional;
import java.util.*;import java.time.LocalDate;import java.math.BigDecimal;
@Service public class PortalService {
 private final RecordRepository repo;
 public final Map<String,List<List<Object>>> metadata;
 public PortalService(RecordRepository r,ObjectMapper mapper)throws Exception{repo=r;metadata=mapper.readValue(new ClassPathResource("resources.json").getInputStream(),new TypeReference<>(){});}
 void fail(String message){throw new ApiException(HttpStatus.BAD_REQUEST,message);}
 void deny(){throw new ApiException(HttpStatus.FORBIDDEN,"This record is outside your permitted access");}
 void table(String t){if(!metadata.containsKey(t))throw new ApiException(HttpStatus.NOT_FOUND,"Module not found");}
 long profile(User u,String table){var x=repo.query("select id from "+table+" where user_id=?",u.getId());return x.isEmpty()?-1:((Number)x.get(0).get("id")).longValue();}
 String children(User u){return u.getRole().equals("STUDENT")?"select id from students where user_id="+u.getId():"select student_id from student_parents where parent_id="+profile(u,"parents");}
 String classes(User u){return u.getRole().equals("TEACHER")?"select class_id from subjects where teacher_id="+profile(u,"teachers"):"select class_id from enrolments where student_id in ("+children(u)+")";}
 public String scope(String t,User u){
  table(t);if(u.getRole().equals("ADMIN"))return "1=1";
  boolean teacher=u.getRole().equals("TEACHER");String cls=classes(u);String stu=teacher?"select student_id from enrolments where class_id in ("+cls+")":children(u);
  return switch(t){
   case "institutions","academic_years" -> "1=1";
   case "classes" -> "id in ("+cls+")";
   case "sections","enrolments","fee_structures","examinations" -> "class_id in ("+cls+")"+(t.equals("enrolments")?" and student_id in ("+stu+")":"");
   case "subjects" -> teacher?"teacher_id="+profile(u,"teachers"):"class_id in ("+cls+")";
   case "teachers" -> teacher?"user_id="+u.getId():"id in (select teacher_id from subjects where class_id in ("+cls+"))";
   case "parents" -> u.getRole().equals("PARENT")?"user_id="+u.getId():"1=0";
   case "students" -> "id in ("+stu+")";
   case "student_parents" -> u.getRole().equals("PARENT")?"parent_id="+profile(u,"parents"):"1=0";
   case "attendance" -> "student_id in ("+stu+")";
   case "fee_payments" -> teacher?"1=0":"student_id in ("+stu+")";
   case "assignments" -> teacher?"teacher_id="+profile(u,"teachers"):"class_id in ("+cls+")";
   case "assignment_submissions" -> teacher?"assignment_id in (select id from assignments where teacher_id="+profile(u,"teachers")+")":"student_id in ("+stu+")";
   case "examination_results" -> teacher?"examination_id in (select id from examinations where subject_id in (select id from subjects where teacher_id="+profile(u,"teachers")+"))":"student_id in ("+stu+")";
   case "announcements" -> "audience in ('ALL','"+u.getRole()+"')";
   case "notifications" -> "user_id="+u.getId();
   default -> "1=0";
  };
 }
 public PageDto list(String t,User u,int page,int size,String search,String sort,String direction,Long classId,Long studentId,String from,String to){
  table(t);page=Math.max(page,0);size=Math.max(1,Math.min(size,100));var fields=metadata.get(t).stream().map(f->f.get(0).toString()).toList();if(!fields.contains(sort)&&!sort.equals("id"))sort="id";
  var args=new ArrayList<Object>();String where=scope(t,u);
  if(search!=null&&!search.isBlank()){var textFields=metadata.get(t).stream().filter(f->Set.of("text","textarea","email").contains(f.get(1))).map(f->"lower("+f.get(0)+") like ?").toList();if(!textFields.isEmpty()){where+=" and ("+String.join(" or ",textFields)+")";textFields.forEach(f->args.add("%"+search.toLowerCase()+"%"));}}
  if(classId!=null){if(t.equals("classes")){where+=" and id=?";args.add(classId);}else if(fields.contains("class_id")){where+=" and class_id=?";args.add(classId);}else if(fields.contains("student_id")||t.equals("students")){where+=" and "+(t.equals("students")?"id":"student_id")+" in (select student_id from enrolments where class_id=?)";args.add(classId);}}
  if(studentId!=null&&(fields.contains("student_id")||t.equals("students"))){where+=" and "+(t.equals("students")?"id":"student_id")+"=?";args.add(studentId);}
  if(studentId!=null&&fields.contains("class_id")&&!fields.contains("student_id")){where+=" and class_id in (select class_id from enrolments where student_id=?)";args.add(studentId);}
  String date=metadata.get(t).stream().filter(f->f.get(1).equals("date")).map(f->f.get(0).toString()).findFirst().orElse("created_at");
  if(from!=null&&!from.isBlank()){where+=" and "+date+">=?";args.add(java.sql.Date.valueOf(from));}if(to!=null&&!to.isBlank()){where+=" and "+date+(date.equals("created_at")?"<?":"<=?");args.add(java.sql.Date.valueOf(date.equals("created_at")?LocalDate.parse(to).plusDays(1).toString():to));}
  long total=repo.count("select count(*) from "+t+" where "+where,args.toArray());args.add(size);args.add((long)page*size);
  return new PageDto(repo.query("select * from "+t+" where "+where+" order by "+sort+("desc".equalsIgnoreCase(direction)?" desc":" asc")+" limit ? offset ?",args.toArray()),total,page,size);
 }
 public Map<String,Object> get(String t,long id,User u){var rows=repo.query("select * from "+t+" where id=? and "+scope(t,u),id);if(rows.isEmpty())throw new ApiException(HttpStatus.NOT_FOUND,"Record not found or unavailable");return rows.get(0);}
 long num(Map<String,Object>d,String k){try{return new BigDecimal(d.get(k).toString()).longValueExact();}catch(Exception e){throw new ApiException(HttpStatus.BAD_REQUEST,"Invalid "+k);}}
 Map<String,Object> raw(String t,long id){var rows=repo.query("select * from "+t+" where id=?",id);if(rows.isEmpty())throw new ApiException(HttpStatus.BAD_REQUEST,"Referenced record not found");return rows.get(0);}
 boolean enrolled(long student,long cls){return repo.count("select count(*) from enrolments where student_id=? and class_id=?",student,cls)>0;}
 void teacherClass(User u,long cls){if(u.getRole().equals("TEACHER")&&repo.count("select count(*) from subjects where teacher_id=? and class_id=?",profile(u,"teachers"),cls)==0)deny();}
 void teacherSubject(User u,long sub){if(u.getRole().equals("TEACHER")&&num(raw("subjects",sub),"teacher_id")!=profile(u,"teachers"))deny();}
 public boolean writable(String t,User u){return u.getRole().equals("ADMIN")||u.getRole().equals("TEACHER")&&Set.of("attendance","assignments","assignment_submissions","examination_results").contains(t)||u.getRole().equals("STUDENT")&&t.equals("assignment_submissions");}
 @Transactional public Map<String,Object> save(String t,Long id,Map<String,Object> input,User u){
  table(t);if(!writable(t,u))deny();Map<String,Object> old=id==null?null:get(t,id,u);var d=new LinkedHashMap<String,Object>();
  for(var f:metadata.get(t)){String n=f.get(0).toString(),kind=f.get(1).toString();Object value=input.get(n);boolean required=(Boolean)f.get(2);
   if(value==null||value.toString().isBlank()){if(required)fail(n+" is required");d.put(n,null);continue;}
   String v=value.toString().trim();if(v.length()>10000)fail(n+" is too long");
   if(kind.equals("date"))value=java.sql.Date.valueOf(v);
   else if(kind.equals("number")||kind.equals("money")){value=new BigDecimal(v);if(((BigDecimal)value).signum()<0||((BigDecimal)value).compareTo(new BigDecimal("9999999999.99"))>0)fail("Invalid amount or marks");}
   else if(metadata.containsKey(kind)||kind.equals("users")){value=Long.valueOf(v);raw(kind,(Long)value);}
   else {value=v;if(kind.startsWith("enum:")&&!Arrays.asList(kind.substring(5).split(",")).contains(v))fail("Invalid "+n);if(kind.equals("email")&&!v.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$"))fail("Invalid email");}
   d.put(n,value);
  }
  if(t.equals("assignments")&&d.get("classroom_url")!=null){try{var link=java.net.URI.create(d.get("classroom_url").toString());if(!"https".equals(link.getScheme())||!"classroom.google.com".equals(link.getHost())||link.getUserInfo()!=null||link.getPort()!=-1)fail("Use a valid HTTPS Google Classroom assignment link");}catch(IllegalArgumentException e){fail("Use a valid HTTPS Google Classroom assignment link");}}
  if(t.equals("academic_years")&&d.get("start_date").toString().compareTo(d.get("end_date").toString())>0)fail("End date must follow start date");
  if(Set.of("students","parents","teachers").contains(t)){String role=Map.of("students","STUDENT","parents","PARENT","teachers","TEACHER").get(t);if(!raw("users",num(d,"user_id")).get("role").equals(role))fail("User role does not match this profile");}
  if(t.equals("enrolments")){if(num(raw("sections",num(d,"section_id")),"class_id")!=num(d,"class_id"))fail("Section belongs to a different class");if(num(raw("classes",num(d,"class_id")),"academic_year_id")!=num(d,"academic_year_id"))fail("Academic year does not match class");}
  if(t.equals("attendance")){teacherClass(u,num(d,"class_id"));if(!enrolled(num(d,"student_id"),num(d,"class_id")))fail("Student is not enrolled in this class");if(LocalDate.parse(d.get("attendance_date").toString()).isAfter(LocalDate.now()))fail("Cannot record future attendance");}
  if(Set.of("assignments","examinations").contains(t)){var subject=raw("subjects",num(d,"subject_id"));if(num(subject,"class_id")!=num(d,"class_id"))fail("Subject does not belong to class");if(t.equals("assignments")){if(num(subject,"teacher_id")!=num(d,"teacher_id"))fail("Teacher does not teach this subject");teacherSubject(u,num(d,"subject_id"));}if(new BigDecimal(d.get("max_marks").toString()).signum()<=0)fail("Maximum marks must be greater than zero");}
  if(t.equals("assignment_submissions")){var a=raw("assignments",num(d,"assignment_id"));if(a.get("classroom_url")!=null&&!a.get("classroom_url").toString().isBlank())fail("Submit and evaluate this assignment in Google Classroom");if(!enrolled(num(d,"student_id"),num(a,"class_id")))fail("Student is not enrolled in assignment class");if(u.getRole().equals("STUDENT")){if(num(d,"student_id")!=profile(u,"students"))deny();if(LocalDate.parse(a.get("due_date").toString()).isBefore(LocalDate.now()))fail("Submission deadline has passed");if(old!=null&&old.get("marks")!=null)fail("Evaluated submissions cannot be changed");d.put("marks",null);d.put("feedback",null);}if(u.getRole().equals("TEACHER")){if(num(a,"teacher_id")!=profile(u,"teachers"))deny();if(old==null)fail("Teachers evaluate existing submissions");d.put("assignment_id",old.get("assignment_id"));d.put("student_id",old.get("student_id"));d.put("content",old.get("content"));a=raw("assignments",num(d,"assignment_id"));}if(d.get("marks")!=null&&new BigDecimal(d.get("marks").toString()).compareTo(new BigDecimal(a.get("max_marks").toString()))>0)fail("Marks exceed assignment maximum");}
  if(t.equals("examination_results")){var e=raw("examinations",num(d,"examination_id"));teacherSubject(u,num(e,"subject_id"));if(!enrolled(num(d,"student_id"),num(e,"class_id")))fail("Student is not enrolled in examination class");if(new BigDecimal(d.get("marks").toString()).compareTo(new BigDecimal(e.get("max_marks").toString()))>0)fail("Marks exceed examination maximum");}
  if(t.equals("fee_payments")){var fee=raw("fee_structures",num(d,"fee_structure_id"));if(!enrolled(num(d,"student_id"),num(fee,"class_id")))fail("Fee is not assigned to student class");repo.query("select id from fee_structures where id=? for update",num(d,"fee_structure_id"));BigDecimal paid=repo.jdbc().queryForObject("select coalesce(sum(amount),0) from fee_payments where student_id=? and fee_structure_id=? and id<>?",BigDecimal.class,num(d,"student_id"),num(d,"fee_structure_id"),id==null?-1:id);BigDecimal amount=new BigDecimal(d.get("amount").toString());if(amount.signum()<=0||paid.add(amount).compareTo(new BigDecimal(fee.get("amount").toString()))>0)fail("Payment must be positive and cannot exceed the outstanding balance");}
  var values=new ArrayList<Object>(d.values());
  if(id==null){String sql="insert into "+t+" ("+String.join(",",d.keySet())+") values ("+String.join(",",Collections.nCopies(d.size(),"?"))+")";var kh=new org.springframework.jdbc.support.GeneratedKeyHolder();repo.jdbc().update(c->{var ps=c.prepareStatement(sql,new String[]{"id"});for(int i=0;i<values.size();i++)ps.setObject(i+1,values.get(i));return ps;},kh);id=kh.getKey().longValue();}
  else {values.add(id);repo.jdbc().update("update "+t+" set "+String.join(",",d.keySet().stream().map(k->k+"=?").toList())+",updated_at=CURRENT_TIMESTAMP where id=?",values.toArray());}
  return get(t,id,u);
 }
 @Transactional public void delete(String t,long id,User u){if(!u.getRole().equals("ADMIN"))deny();get(t,id,u);repo.jdbc().update("delete from "+t+" where id=?",id);}
 public Map<String,Object> dashboard(User u,Long cls,Long child,String from,String to){
  var data=new LinkedHashMap<String,Object>();for(String t:List.of("students","teachers","classes","attendance","assignments","examinations","examination_results","fee_payments","fee_structures","announcements","assignment_submissions")){var p=list(t,u,0,100,"","id","asc",cls,child,(Set.of("attendance","examination_results","fee_payments").contains(t)?from:null),(Set.of("attendance","examination_results","fee_payments").contains(t)?to:null));var items=new ArrayList<Map<String,Object>>(p.items());for(int page=1;items.size()<p.total();page++){var next=list(t,u,page,100,"","id","asc",cls,child,(Set.of("attendance","examination_results","fee_payments").contains(t)?from:null),(Set.of("attendance","examination_results","fee_payments").contains(t)?to:null));if(next.items().isEmpty())break;items.addAll(next.items());}data.put(t,new PageDto(items,p.total(),0,items.size()));}
  String assignmentScope=scope("assignments",u);String studentScope=scope("students",u);var args=new ArrayList<Object>();String filter="";if(cls!=null){filter+=" and a.class_id=?";args.add(cls);}if(child!=null){filter+=" and e.student_id=?";args.add(child);}
  long pending=repo.count("select count(*) from assignments a join enrolments e on e.class_id=a.class_id where a.id in (select id from assignments where "+assignmentScope+") and e.student_id in (select id from students where "+studentScope+") and not exists (select 1 from assignment_submissions z where z.assignment_id=a.id and z.student_id=e.student_id)"+filter,args.toArray());data.put("pendingAssignments",pending);
  return data;
 }
 @Transactional public List<Map<String,Object>> bulkAttendance(List<Map<String,Object>> rows,User u){if(rows.isEmpty()||rows.size()>100)fail("Choose between 1 and 100 attendance records");var result=new ArrayList<Map<String,Object>>();for(var r:rows){Long id=r.get("id")==null?null:num(r,"id");result.add(save("attendance",id,r,u));}return result;}
 public List<Map<String,Object>> feeLedger(User u){if(u.getRole().equals("TEACHER"))deny();return repo.query("select s.id student_id,s.name student_name,f.id fee_structure_id,f.name fee_name,f.due_date,f.amount,coalesce(sum(p.amount),0) paid,f.amount-coalesce(sum(p.amount),0) balance from students s join enrolments e on e.student_id=s.id join fee_structures f on f.class_id=e.class_id left join fee_payments p on p.student_id=s.id and p.fee_structure_id=f.id where s.id in (select id from students where "+scope("students",u)+") group by s.id,s.name,f.id,f.name,f.due_date,f.amount order by s.name,f.id");}
 @Transactional public void readNotification(long id,User u){get("notifications",id,u);repo.jdbc().update("update notifications set status='READ',updated_at=CURRENT_TIMESTAMP where id=?",id);}

}
