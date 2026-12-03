import React from 'react';
import { beforeEach, it, expect, vi } from 'vitest';
import {render,screen,waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {MemoryRouter,Routes,Route,useLocation} from 'react-router-dom';
import {HelmetProvider} from 'react-helmet-async';
import {LoginPage} from '../pages/Public';
import Communications from '../workspace/Communications';
const mocks=vi.hoisted(()=>({post:vi.fn(),login:vi.fn(),refresh:vi.fn(),visible:vi.fn()}));
vi.mock('../services/api',()=>({api:{post:mocks.post},message:e=>e.response?.data?.message||e.message}));
vi.mock('../context/AuthContext',()=>({useAuth:()=>({login:mocks.login,user:null})}));
vi.mock('../workspace/WorkspaceContext',()=>({useWorkspace:()=>({user:{id:1,role:'ADMIN'},visible:mocks.visible,refresh:mocks.refresh})}));
function Location(){const l=useLocation();return <div data-testid="location">{l.pathname} {JSON.stringify(l.state)}</div>}
function App(){return <HelmetProvider><MemoryRouter initialEntries={['/register']}><Location/><Routes><Route path="/register" element={<LoginPage registerMode/>}/><Route path="/login" element={<LoginPage/>}/></Routes></MemoryRouter></HelmetProvider>}
beforeEach(()=>{vi.clearAllMocks()});
async function request(){const user=userEvent.setup();await user.type(screen.getByLabelText('Full name'),'Fictional Learner');await user.type(screen.getByLabelText('Email address'),'learner@example.test');await user.type(screen.getByLabelText('Password'),'FictionalPass2026!');await user.click(screen.getByRole('button',{name:'Request an account'}));}
it('returns to login after a request, prefills email and explains approval without exposing password',async()=>{
 mocks.post.mockResolvedValue({data:{message:'Request saved'}});render(<App/>);await request();
 await screen.findByRole('heading',{name:'Welcome back.'});expect(screen.getByRole('status')).toHaveTextContent('awaiting administrator approval');expect(screen.getByRole('status')).toHaveTextContent('learner@example.test');
 expect(screen.getByLabelText('Email address')).toHaveValue('learner@example.test');expect(screen.getByLabelText('Password')).toHaveValue('');expect(screen.getByTestId('location')).not.toHaveTextContent('FictionalPass2026!');expect(mocks.login).not.toHaveBeenCalled();
});
it('keeps the request form and typed details when registration fails',async()=>{
 mocks.post.mockRejectedValue({response:{data:{message:'This email is already registered'}}});render(<App/>);await request();expect(await screen.findByRole('alert')).toHaveTextContent('already registered');expect(screen.getByTestId('location')).toHaveTextContent('/register');expect(screen.getByLabelText('Email address')).toHaveValue('learner@example.test');
});
it('shows the admin access request with a direct link to the requested account',()=>{
 mocks.visible.mockReturnValue([{id:82,user_id:1,title:'Access request: Fictional Learner',message:'learner@example.test requested student access.',status:'UNREAD',created_at:'2026-11-24',request_email:'learner@example.test'}]);
 render(<HelmetProvider><MemoryRouter initialEntries={['/app/notifications']}><Communications/></MemoryRouter></HelmetProvider>);
 expect(screen.getByRole('heading',{name:'Access request: Fictional Learner'})).toBeVisible();expect(screen.getByRole('link',{name:'Review access request'})).toHaveAttribute('href','/app/users?search=learner%40example.test');expect(screen.getByText('Unread')).toBeVisible();
});
