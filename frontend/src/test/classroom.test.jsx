import React from 'react';
import {it,expect,vi} from 'vitest';
import {render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter} from 'react-router-dom';
import {HelmetProvider} from 'react-helmet-async';
import Assignments from '../workspace/Assignments';
import {classroomLink} from '../workspace/classroom';
vi.mock('../workspace/WorkspaceContext',()=>({useWorkspace:()=>({user:{id:101,role:'STUDENT'},ownStudent:{id:1},visible:t=>t==='assignments'?[{id:1,title:'Classroom task',description:'Complete the worksheet',classroom_url:'https://classroom.google.com/c/test/a/task',class_id:1,subject_id:1,teacher_id:1,due_date:'2099-12-01',max_marks:25}]:[],lookup:()=>({name:'Mathematics'}),refresh:vi.fn()})}));
it('accepts only genuine HTTPS Google Classroom links',()=>{
 expect(classroomLink('https://classroom.google.com/c/test/a/task')).toContain('classroom.google.com');
 for(const url of ['javascript:alert(1)','http://classroom.google.com','https://classroom.google.com.evil.test','https://classroom.google.com@evil.test','https://user:pass@classroom.google.com','https://example.test','invalid'])expect(classroomLink(url)).toBe('');
});
it('opens a linked assignment in Classroom and explains that submissions and marks stay there',async()=>{
 render(<HelmetProvider><MemoryRouter><Assignments/></MemoryRouter></HelmetProvider>);
 expect(screen.getByRole('link',{name:'Open in Google Classroom'})).toHaveAttribute('href','https://classroom.google.com/c/test/a/task');
 await userEvent.click(screen.getByRole('button',{name:'View instructions'}));
 expect(screen.getByText(/do not automatically sync/)).toBeVisible();expect(screen.queryByLabelText('Your answer')).not.toBeInTheDocument();
});
