"""Run against a disposable demo database only: creates/modifies fictional records."""
import urllib.request,urllib.error,json,os,datetime,uuid
BASE=os.environ.get('API_BASE','http://localhost:8080/api')
checks=[]
for path in ['/actuator/health','/v3/api-docs','/swagger-ui/index.html']:
 with urllib.request.urlopen(BASE.removesuffix('/api')+path,timeout=30) as r:assert r.status==200
 checks.append('GET '+path+': 200')
def call(method,path,data=None,token=None,expected=200):
 headers={'Content-Type':'application/json'}
 if token:headers['Authorization']='Bearer '+token
 req=urllib.request.Request(BASE+path,data=None if data is None else json.dumps(data).encode(),headers=headers,method=method)
 try:
  with urllib.request.urlopen(req,timeout=30) as r:status=r.status;body=json.load(r)
 except urllib.error.HTTPError as e:status=e.code;body=json.load(e)
 assert status==expected,(method,path,status,body)
 checks.append(f'{method} {path}: {status}')
 return body
T={r:call('POST','/auth/login',{'email':r+'@edumanage.demo','password':'EduDemo@2026'})['token'] for r in ['admin','teacher','student','parent']}
a=T['admin'];teacher=T['teacher'];student=T['student'];parent=T['parent']
call('GET','/records/students',expected=401)
call('GET','/records/students/2',token=parent,expected=404)
assert call('GET','/records/students',token=parent)['total']==3
assert call('GET','/records/attendance?studentId=2',token=parent)['total']==0
assert len(call('GET','/fee-ledger',token=parent))==3
call('GET','/fee-ledger',token=teacher,expected=403)
for r,t in T.items():
 d=call('GET','/dashboard',token=t)
 assert 'pendingAssignments' in d
 if r=='admin':assert len(d['attendance']['items'])==1000
 for m in ['institutions','academic_years','students','teachers','parents','classes','sections','subjects','enrolments','student_parents','attendance','assignments','assignment_submissions','examinations','examination_results','fee_structures','fee_payments','announcements','notifications']:
  call('GET','/records/'+m+'?page=0&size=10',token=t)
future=(datetime.date.today()+datetime.timedelta(days=30)).isoformat();today=datetime.date.today().isoformat()
assignment=call('POST','/records/assignments',{'title':'Acceptance task','description':'Explain the approach.','class_id':1,'subject_id':1,'teacher_id':1,'due_date':future,'max_marks':20},teacher)
submission=call('POST','/records/assignment_submissions',{'assignment_id':assignment['id'],'student_id':1,'content':'Completed acceptance answer','marks':20,'feedback':'Forged feedback'},student)
assert submission['marks'] is None and submission['feedback'] is None
submission.update(marks=18,feedback='Checked by teacher')
assert call('PUT','/records/assignment_submissions/'+str(submission['id']),submission,teacher)['marks']==18
call('PUT','/records/assignment_submissions/'+str(submission['id']),submission,student,expected=400)
call('POST','/records/assignment_submissions',{'assignment_id':assignment['id'],'student_id':2,'content':'Other child'},student,expected=403)
call('POST','/records/examination_results',{'examination_id':11,'student_id':1,'marks':101},teacher,expected=400)
result=call('POST','/records/examination_results',{'examination_id':11,'student_id':1,'marks':91,'remarks':'Acceptance result'},teacher)
call('POST','/records/fee_payments',{'fee_structure_id':1,'student_id':1,'amount':1,'payment_date':today,'method':'CASH','reference':str(uuid.uuid4())},a,expected=400)
pay=call('POST','/records/fee_payments',{'fee_structure_id':1,'student_id':4,'amount':1000,'payment_date':today,'method':'CASH','reference':'ACCEPT-'+str(uuid.uuid4())},a)
assert next(x for x in call('GET','/fee-ledger',token=a) if x['student_id']==4)['balance']==14000
bulk=call('POST','/attendance/bulk',[{'student_id':1,'class_id':1,'attendance_date':today,'status':'PRESENT'},{'student_id':2,'class_id':1,'attendance_date':today,'status':'ABSENT'}],teacher)
assert len(bulk)==2
before=call('GET','/records/attendance',token=a)['total']
call('POST','/attendance/bulk',[{'student_id':3,'class_id':1,'attendance_date':today,'status':'PRESENT'},{'student_id':11,'class_id':2,'attendance_date':today,'status':'PRESENT'}],teacher,expected=403)
assert call('GET','/records/attendance',token=a)['total']==before
n=call('GET','/records/notifications',token=student)['items'][0]
call('POST','/notifications/'+str(n['id'])+'/read',{},student)
assert call('GET','/records/notifications/'+str(n['id']),token=student)['status']=='READ'
call('POST','/notifications/1/read',{},student,expected=404)
call('POST','/auth/register',{'name':'Acceptance Student','email':'accept-'+str(uuid.uuid4())+'@example.edu','password':'LongPassword123','role':'ADMIN'})
# CRUD across academic setup, profiles and relationships.
created=[]
def create(m,d):
 x=call('POST','/records/'+m,d,a);created.append((m,x['id']));return x
suffix=str(uuid.uuid4())[:8]
year=create('academic_years',{'name':'Acceptance '+suffix,'start_date':today,'end_date':future})
c=create('classes',{'name':'Acceptance class','academic_year_id':year['id']})
section=create('sections',{'name':'A','class_id':c['id']})
profiles={}
for role,module in [('TEACHER','teachers'),('STUDENT','students'),('PARENT','parents')]:
 u=call('POST','/users',{'name':'Acceptance '+role,'email':role.lower()+suffix+'@example.edu','role':role,'enabled':True,'password':'UniquePassword123'},a)
 d={'user_id':u['id'],'name':'Acceptance '+role,'phone':'0000000000'}
 if role=='TEACHER':d.update(employee_no='T-'+suffix,qualification='M.Ed.')
 if role=='STUDENT':d.update(admission_no='S-'+suffix,date_of_birth='2010-01-01')
 profiles[role]=create(module,d)
sub=create('subjects',{'name':'Acceptance subject','code':suffix,'class_id':c['id'],'teacher_id':profiles['TEACHER']['id']})
en=create('enrolments',{'student_id':profiles['STUDENT']['id'],'class_id':c['id'],'section_id':section['id'],'academic_year_id':year['id'],'roll_number':'1'})
link=create('student_parents',{'student_id':profiles['STUDENT']['id'],'parent_id':profiles['PARENT']['id'],'relationship':'Guardian'})
fee=create('fee_structures',{'name':'Acceptance tuition','class_id':c['id'],'amount':5000,'due_date':future})
ex=create('examinations',{'name':'Acceptance exam','class_id':c['id'],'subject_id':sub['id'],'exam_date':future,'start_time':'09:00','room':'A1','max_marks':100})
an=create('announcements',{'title':'Acceptance announcement','content':'Institution notice','audience':'PARENT'})
an['title']='Updated acceptance announcement'
assert call('PUT','/records/announcements/'+str(an['id']),an,a)['title'].startswith('Updated')
for m,i in reversed(created):call('DELETE',f'/records/{m}/{i}',token=a)
print(json.dumps({'status':'PASS','http_checks':len(checks),'checks':checks},indent=2))
