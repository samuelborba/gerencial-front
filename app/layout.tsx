export const metadata = { title: 'Financeiro — Dashboard PROTO v6.1' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang='pt-br'><body style={{ fontFamily:'Inter, ui-sans-serif, system-ui', maxWidth:1240, margin:'0 auto', padding:16 }}>
  <nav style={{ display:'flex', gap:12, marginBottom:16, flexWrap:'wrap' }}>
    <a href='/'>Início</a>
    <a href='/login'>Login</a>
    <a href='/dashboard'>Dashboard</a>
    <a href='/relatorio'>Relatório (HTML→PDF)</a>
  </nav>{children}</body></html>);
}
