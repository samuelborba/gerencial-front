'use client';
import { useEffect, useState } from 'react';
import { apiGet } from '../../lib/api';
import { pct, money } from '../../lib/format';

type Row={month:string;vendas:number;compras:number;estoque_inicial:number;estoque_final:number;cmv:number;despesas:number;impostos:number;lucro_bruto:number;lucro_operacional:number;lucro_liquido:number;indicadores:any};

type SeriePoint={x:string,y:number};

function MiniLine({data}:{data:SeriePoint[]}){
  const w=420,h=140,p=10; const xs=data.map(d=>d.y); const max=Math.max(1,...xs); const min=Math.min(0,...xs);
  const scaleX=(i:number)=> p + i*( (w-2*p)/Math.max(1,data.length-1) );
  const scaleY=(v:number)=> h - p - ( (v-min)/(max-min||1) )*(h-2*p);
  const path = data.map((d,i)=> `${i?'L':'M'}${scaleX(i)},${scaleY(d.y)}`).join(' ');
  return (<svg width={w} height={h} style={{border:'1px solid #e5e7eb', borderRadius:10}}>
    <path d={path} fill='none' strokeWidth={2} />
  </svg>);
}

export default function Dashboard(){
  const [from,setFrom]=useState(''); const [to,setTo]=useState('');
  const [rows,setRows]=useState<Row[]>([]);
  async function load(){
    const params:any={}; if(from)params.month_from=from+'-01'; if(to)params.month_to=to+'-01';
    const data=await apiGet('/dre/summary',params); setRows(data.items||[]);
  }
  useEffect(()=>{load();},[]);

  const vendasSerie = rows.map((r,i)=>({x:String(i), y:r.vendas||0}));
  const cmvSerie    = rows.map((r,i)=>({x:String(i), y:r.cmv||0}));
  const lucroSerie  = rows.map((r,i)=>({x:String(i), y:r.lucro_liquido||0}));
  const last = rows[rows.length-1];

  const KPIs = last ? [
    {label:'Vendas (mês)', value: money(last.vendas)},
    {label:'CMV/Vendas', value: pct(last.indicadores?.cmv_vendas||0)},
    {label:'Compras/Vendas', value: pct(last.indicadores?.compras_vendas||0)},
    {label:'Lucro Bruto/Vendas', value: pct(last.indicadores?.lucro_bruto_vendas||0)},
    {label:'Lucro Operacional/Vendas', value: pct(last.indicadores?.lucro_operacional_vendas||0)},
    {label:'Lucro Líquido/Vendas', value: pct(last.indicadores?.lucro_liquido_vendas||0)},
  ]: [];

  return (
    <main>
      <h2>Dashboard (PROTO)</h2>
      <div style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
        <label>De: <input type='month' value={from} onChange={e=>setFrom(e.target.value)} /></label>
        <label>Até: <input type='month' value={to} onChange={e=>setTo(e.target.value)} /></label>
        <button onClick={load}>Aplicar</button>
      </div>
      <div style={{marginTop:8}}>
        <a href={`/relatorio?m=${from||''}`} target="_blank" rel="noreferrer">Abrir Relatório (HTML→PDF) com mês atual</a>
      </div>

      <section style={{ display:'grid', gridTemplateColumns:'repeat(3, minmax(0,1fr))', gap:12, marginTop:12 }}>
        {KPIs.map((k,i)=> (
          <div key={i} style={{ padding:14, border:'1px solid #eee', borderRadius:14, background:'#fafafa' }}>
            <div style={{ fontSize:12, opacity:0.7 }}>{k.label}</div>
            <div style={{ fontSize:22, fontWeight:600 }}>{k.value}</div>
          </div>
        ))}
      </section>

      <section style={{ display:'grid', gridTemplateColumns:'repeat(3, minmax(0,1fr))', gap:16, marginTop:16 }}>
        <div><h3>Vendas (histórico)</h3><MiniLine data={vendasSerie} /></div>
        <div><h3>CMV (histórico)</h3><MiniLine data={cmvSerie} /></div>
        <div><h3>Lucro Líquido (histórico)</h3><MiniLine data={lucroSerie} /></div>
      </section>
    </main>
  );
}
