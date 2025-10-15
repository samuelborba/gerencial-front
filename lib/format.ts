export function pct(n:number){ return (n*100).toFixed(1)+'%'; }
export function money(n:number){ return 'R$ '+Number(n||0).toFixed(2); }
