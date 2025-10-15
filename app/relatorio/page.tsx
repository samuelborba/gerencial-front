'use client';
import { useEffect, useMemo, useState } from 'react';
import { apiGet } from '../../lib/api';

function money(n:number){ return 'R$ '+Number(n||0).toFixed(2); }
function pct(n:number){ return (n*100).toFixed(1)+'%'; }

export default function Relatorio(){
  const [month,setMonth]=useState<string>('');
  const [data,setData]=useState<any>(null);
  const [empresa,setEmpresa]=useState<string>('Sua Empresa');

  async function load(){
    if(!month) return alert('Selecione o mês');
    const resp = await apiGet('/reports/gerencial',{ month });
    setData(resp);
  }

  useEffect(()=>{
    const d = new Date(); setMonth(d.toISOString().slice(0,7));
  },[]);

  const m = data?.month || {}; const y = data?.ytd || {}; const inv = data?.inventory || {};
  const gMonth = data?.by_group_month || {}; const gYtd = data?.by_group_ytd || {};
  const groups = useMemo(()=>Array.from(new Set([...Object.keys(gMonth||{}), ...Object.keys(gYtd||{})])), [gMonth,gYtd]);

  return (
    <main style={{ maxWidth: 900, margin: '0 auto' }}>
      <header style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
        <div>
          <h2 style={{ margin: 0 }}>Relatório Gerencial — <input value={empresa} onChange={e=>setEmpresa(e.target.value)} style={{ fontSize:16, padding:2, border:'1px solid #e5e7eb', borderRadius:6 }} /></h2>
          <div style={{ color:'#666', fontSize:12 }}>Mês ref.: <input type="month" value={month} onChange={e=>setMonth(e.target.value)} style={{ fontSize:12 }} /> • Emitido em: {new Date().toISOString().slice(0,10)}</div>
        </div>
        <div>
          <button onClick={load} style={{ marginRight: 8 }}>Atualizar</button>
          <button onClick={()=>window.print()}>Exportar PDF</button>
        </div>
      </header>

      <section style={{ display:'grid', gridTemplateColumns:'repeat(3, minmax(0,1fr))', gap:12, margin:'16px 0 24px' }}>
        <div style={{ border:'1px solid #e5e7eb', borderRadius:12, padding:12, background:'#fafafa' }}>
          <div style={{ fontSize:12, color:'#666' }}>Vendas (mês)</div>
          <div style={{ fontSize:20, fontWeight:600 }}>{money(m.vendas||0)}</div>
        </div>
        <div style={{ border:'1px solid #e5e7eb', borderRadius:12, padding:12, background:'#fafafa' }}>
          <div style={{ fontSize:12, color:'#666' }}>CMV / Vendas</div>
          <div style={{ fontSize:20, fontWeight:600 }}>{pct(m.percent?.cmv_vendas||0)}</div>
        </div>
        <div style={{ border:'1px solid #e5e7eb', borderRadius:12, padding:12, background:'#fafafa' }}>
          <div style={{ fontSize:12, color:'#666' }}>Lucro Líquido / Vendas</div>
          <div style={{ fontSize:20, fontWeight:600 }}>{pct(m.percent?.lucro_liquido_vendas||0)}</div>
        </div>
      </section>

      <section>
        <h3>Resumo DRE</h3>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
          <thead><tr><th style={{textAlign:'left'}}>Item</th><th>Mês</th><th>% Vendas</th><th>YTD</th><th>% Vendas</th></tr></thead>
          <tbody>
            <tr><td>Vendas</td><td>{money(m.vendas||0)}</td><td></td><td>{money(y.vendas||0)}</td><td></td></tr>
            <tr><td>CMV</td><td>{money(m.cmv||0)}</td><td>{pct(m.percent?.cmv_vendas||0)}</td><td>{money(y.cmv||0)}</td><td>{pct(y.percent?.cmv_vendas||0)}</td></tr>
            <tr><td>Lucro Bruto</td><td>{money(m.lucro_bruto||0)}</td><td>{pct(m.percent?.lucro_bruto_vendas||0)}</td><td>{money(y.lucro_bruto||0)}</td><td>{pct(y.percent?.lucro_bruto_vendas||0)}</td></tr>
            <tr><td>Despesas Operacionais</td><td>{money(m.despesas||0)}</td><td></td><td>{money(y.despesas||0)}</td><td></td></tr>
            <tr><td>Impostos</td><td>{money(m.impostos||0)}</td><td></td><td>{money(y.impostos||0)}</td><td></td></tr>
            <tr><td><b>Lucro Líquido</b></td><td><b>{money(m.lucro_liquido||0)}</b></td><td><b>{pct(m.percent?.lucro_liquido_vendas||0)}</b></td><td><b>{money(y.lucro_liquido||0)}</b></td><td><b>{pct(y.percent?.lucro_liquido_vendas||0)}</b></td></tr>
          </tbody>
        </table>
        <div style={{ fontSize:12, color:'#666', marginTop:6 }}>Estoque: EI {money(inv.estoque_inicial||0)} • EF {money(inv.estoque_final||0)}</div>
      </section>

      <section style={{ marginTop: 22 }}>
        <h3>Despesas por Grupo</h3>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
          <thead><tr><th style={{textAlign:'left'}}>Grupo</th><th>Mês</th><th>YTD</th></tr></thead>
          <tbody>
            {groups.map((g)=> (
              <tr key={g}><td>{g}</td><td style={{textAlign:'right'}}>{money(gMonth[g]||0)}</td><td style={{textAlign:'right'}}>{money(gYtd[g]||0)}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section style={{ marginTop: 22 }}>
        <h3>Comentários Gerenciais</h3>
        <p style={{minHeight:84, border:'1px dashed #e5e7eb', padding:8}}>Ajuste seus comentários aqui antes de imprimir.</p>
      </section>

      <style jsx global>{`
        @media print {
          @page { size: A4; margin: 14mm; }
          nav { display: none !important; }
          button, input[type="month"], input[type="text"], input[type="search"] { display: none !important; }
          main { max-width: 100% !important; }
        }
      `}</style>
    </main>
  );
}
