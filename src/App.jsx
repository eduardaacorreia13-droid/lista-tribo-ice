import React, { useEffect, useState } from "react";

export default function App() {
  const STORAGE_KEY = "tribo-ice-registros-v2";
  const listaInicial = [
    { nome: "Júlia", gc: "Seguras", pago: true, obs: "P" },
    { nome: "Layla M", gc: "Seguras", pago: true },
    { nome: "Loretta P", gc: "Rubi", pago: true },
    { nome: "Maria Cecília", gc: "Rubi", pago: true, obs: "P" },
    { nome: "Anna", gc: "Rubi", pago: true, obs: "P" },
    { nome: "Isaak", gc: "Destemidos", pago: true, obs: "M" },
    { nome: "Matheus", gc: "Destemidos", pago: true, obs: "P" },
    { nome: "Joaquim", gc: "Alcançados", pago: true, obs: "G" },
    { nome: "Guilherme", gc: "Alcançados", pago: true, obs: "M" },
    { nome: "Yuri", gc: "Alcançados", pago: true, obs: "M" },
    { nome: "Lari Bea", gc: "Geral", pago: true, obs: "M" },
    { nome: "Taila", gc: "Geral", pago: false },
    { nome: "Ana Heloísa (irmã do Hélio)", gc: "Geral", pago: true, obs: "P" },
    { nome: "Ana vitória school", gc: "Geral", pago: true, obs: "G" },
    { nome: "Emily school", gc: "Geral", pago: true, obs: "P" }
  ];

  const [registros, setRegistros] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if(raw) return JSON.parse(raw);
      return listaInicial;
    } catch (e) {
      return listaInicial;
    }
  });

  const [nome, setNome] = useState(""); 
  const [gc, setGc] = useState(""); 
  const [obs, setObs] = useState(""); 
  const [busca, setBusca] = useState(""); 

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(registros));
  }, [registros]);

  function adicionarRegistro(e) {
    e.preventDefault();
    if (!nome.trim() || !gc.trim()) return;
    const novo = { id: Date.now(), nome: nome.trim(), gc: gc.trim(), pago: false, obs: obs.trim(), criadoEm: new Date().toISOString() };
    setRegistros([novo, ...registros]);
    setNome(""); setObs(""); 
  }

  function togglePago(id) { setRegistros((r) => r.map(item => item.id===id ? {...item, pago: !item.pago} : item)); }
  function remover(id) { if(!confirm("Remover este registro?")) return; setRegistros(r=>r.filter(i=>i.id!==id)); }

  const grupos = registros.reduce((acc, r) => { if(!acc[r.gc]) acc[r.gc]=[]; acc[r.gc].push(r); return acc; }, {});
  const gruposOrdenados = Object.entries(grupos).sort(([a],[b])=>a.localeCompare(b));
  const registrosFiltrados = (gcFiltro)=>grupos[gcFiltro]?.filter(r=>busca===""||r.nome.toLowerCase().includes(busca.toLowerCase()))||[];

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-blue-900 text-white py-6 shadow">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow">
            <svg viewBox="0 0 64 64" width="40" height="40" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="32" cy="40" rx="18" ry="14" fill="#1E3A8A"/>
              <path d="M32 12c-6 0-10 6-10 10v6c0 6 4 10 10 10s10-4 10-10v-6c0-4-4-10-10-10z" fill="#1E3A8A"/>
              <ellipse cx="26" cy="30" rx="2" ry="3" fill="#fff"/>
              <ellipse cx="38" cy="30" rx="2" ry="3" fill="#fff"/>
              <path d="M30 36c1 1 3 1 4 0 1-1 1-3 0-4-1-1-3-1-4 0-1 1-1 3 0 4z" fill="#fbbf24"/>
            </svg>
          </div>
          <div><h1 className="text-2xl font-bold">Tribo ICE — Controle de Blusas</h1><p className="text-sm">Gerencie compradores, grupos e pagamentos</p></div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 space-y-6">
        <section className="bg-white p-4 rounded-2xl shadow">
          <form onSubmit={adicionarRegistro} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input value={nome} onChange={e=>setNome(e.target.value)} className="p-2 border rounded" placeholder="Nome" />
            <input value={gc} onChange={e=>setGc(e.target.value)} className="p-2 border rounded" placeholder="Grupo (GC)" />
            <input value={obs} onChange={e=>setObs(e.target.value)} className="p-2 border rounded" placeholder="Observações" />
            <button className="bg-blue-500 text-white rounded px-3 py-2">Adicionar</button>
          </form>
        </section>

        <section className="bg-white p-4 rounded-2xl shadow flex items-center gap-4">
          <input value={busca} onChange={e=>setBusca(e.target.value)} placeholder="Buscar por nome" className="flex-1 p-2 border rounded" />
          <span className="text-sm text-gray-600">Total: {registros.length}</span>
        </section>

        {gruposOrdenados.map(([grupo, lista])=>{
          const filtrados = registrosFiltrados(grupo);
          const pagos = lista.filter(r=>r.pago).length;
          return (
            <section key={grupo} className="bg-white p-4 rounded-2xl shadow">
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-xl font-bold text-blue-900">{grupo}</h2>
                <span className="text-sm text-blue-500">{pagos}/{lista.length} pagos</span>
              </div>
              {filtrados.length===0?<p className="text-sm text-gray-500">Nenhum registro.</p>:
              <div className="space-y-2">{filtrados.map(r=>(
                <div key={r.id} className="flex justify-between items-center p-3 border rounded">
                  <div><div className="font-medium">{r.nome}</div><div className="text-xs text-gray-500">{r.obs||'—'}</div></div>
                  <div className="flex gap-2">
                    <button onClick={()=>togglePago(r.id)} className={`px-3 py-1 rounded ${r.pago?'bg-blue-900 text-white':'bg-blue-500 text-white'}`}>
                      {r.pago?'Pago':'Não pago'}
                    </button>
                    <button onClick={()=>remover(r.id)} className="px-3 py-1 border rounded text-sm">Remover</button>
                  </div>
                </div>))}
              </div>}
            </section>
          );
        })}
      </main>

      <footer className="bg-blue-900 text-white py-4 mt-6 text-center text-sm">Feito com 💙 para a Tribo ICE</footer>
    </div>
  );
}