'use client';
import { useState } from 'react';
import { apiLogin } from '../../lib/api';
export default function Login(){
const [username,setUsername]=useState('admin@teste.com');
const [password,setPassword]=useState('teste123');
const [loading,setLoading]=useState(false);
async function onSubmit(e){e.preventDefault();setLoading(true);try{await apiLogin(username,password);alert('Logado!');}catch(e){alert((e as any).message||'Erro ao logar');}finally{setLoading(false);} }
return(<main><h2>Login</h2><form onSubmit={onSubmit} style={{display:'grid',gap:8,maxWidth:360}}>
<input placeholder='usuário' value={username} onChange={e=>setUsername(e.target.value)} />
<input placeholder='senha' type='password' value={password} onChange={e=>setPassword(e.target.value)} />
<button type='submit' disabled={loading}>{loading?'Entrando...':'Entrar'}</button>
</form></main>);}
