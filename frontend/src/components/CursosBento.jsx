// Vista de cursos en formato bento. React + JavaScript, sin Tailwind ni dependencias.
// Props:
//   cursos:  [{ id, titulo, descripcion, temas, completados, estado }]
//            estado: "en_curso" | "disponible" | "completado" | "bloqueado"
//   onAbrir: (curso) => void

const EJEMPLO = [
  { id: 1, titulo: "Fundamentos de la fe", descripcion: "Curso de ejemplo para ver el diseño.", temas: 8, completados: 5, estado: "en_curso" },
  { id: 2, titulo: "La oración", descripcion: "Curso de ejemplo.", temas: 6, completados: 6, estado: "completado" },
  { id: 3, titulo: "Identidad en Cristo", descripcion: "Curso de ejemplo.", temas: 7, completados: 0, estado: "disponible" },
  { id: 4, titulo: "Dones espirituales", descripcion: "Curso de ejemplo.", temas: 9, completados: 0, estado: "bloqueado" },
  { id: 5, titulo: "Liderazgo y servicio", descripcion: "Curso de ejemplo.", temas: 5, completados: 0, estado: "bloqueado" },
];

const ACCION = {
  en_curso: "Continuar curso",
  disponible: "Empezar curso",
  completado: "Repasar curso",
  bloqueado: "Aún no disponible",
};

const ORDEN = { en_curso: 0, disponible: 1, completado: 2, bloqueado: 3 };

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Crimson+Pro:wght@400;500&family=Inter:wght@500;600&display=swap');

.cb { --petroleo:#1A3A4A; --dorado:#C9A24A; --marfil:#F5F1E8; --tinta:#2E2E2E;
  background:var(--marfil); color:var(--tinta); padding:clamp(16px,4vw,40px); }
.cb *, .cb *::before { box-sizing:border-box; }
.cb h2 { font:700 clamp(1.5rem,4vw,2.25rem)/1.2 Cinzel,serif; color:var(--petroleo); margin:0 0 24px; }
.cb-grid { display:grid; grid-template-columns:repeat(6,1fr); gap:12px; list-style:none; margin:0; padding:0; }
.cb-item { grid-column:span 2; display:flex; flex-direction:column; gap:10px; padding:20px;
  background:#fff; border:1px solid #D9D3C3; border-radius:6px; }
.cb-item h3 { font:600 1.1rem/1.3 Cinzel,serif; margin:0; color:var(--petroleo); }
.cb-item p { font:400 1.05rem/1.5 'Crimson Pro',serif; margin:0; }
.cb-meta { font:500 .8rem Inter,sans-serif; margin-top:auto; }
.cb-barra { height:6px; background:rgba(128,128,128,.25); border-radius:3px; overflow:hidden; }
.cb-barra span { display:block; height:100%; background:var(--dorado); transition:width .6s ease; }
.cb button { align-self:flex-start; font:600 .85rem Inter,sans-serif; padding:10px 16px; cursor:pointer;
  background:transparent; color:var(--petroleo); border:1.5px solid var(--petroleo); border-radius:4px; }
.cb button:hover:not(:disabled) { background:var(--petroleo); color:var(--marfil); }
.cb button:focus-visible { outline:3px solid var(--dorado); outline-offset:3px; }
.cb button:disabled { cursor:default; border-style:dashed; opacity:.65; }

/* El curso actual: arco dorado, la pieza principal */
.cb-item.principal { grid-column:span 4; grid-row:span 2; justify-content:flex-end; min-height:340px;
  background:var(--petroleo); border:0; border-radius:160px 160px 6px 6px; padding:clamp(24px,5vw,48px);
  box-shadow:inset 0 0 0 8px var(--petroleo), inset 0 0 0 9px var(--dorado); }
.cb-item.principal h3 { color:var(--marfil); font-size:clamp(1.6rem,4vw,2.5rem); }
.cb-item.principal p, .cb-item.principal .cb-meta { color:var(--marfil); }
.cb-item.principal .cb-meta { margin-top:16px; }
.cb-item.principal button { background:var(--dorado); color:var(--petroleo); border-color:var(--dorado); }
.cb-item.principal button:hover { background:var(--marfil); color:var(--petroleo); }
.cb-item.completado { border-top:4px solid var(--dorado); }
.cb-item.bloqueado { background:transparent; border-style:dashed; }

@media (max-width:760px) {
  .cb-grid { grid-template-columns:repeat(2,1fr); }
  .cb-item { grid-column:span 1; padding:16px; }
  .cb-item.principal { grid-column:span 2; grid-row:auto; border-radius:120px 120px 6px 6px; padding:32px 24px; }
}
@media (max-width:480px) { .cb-item { grid-column:span 2; } }
@media (prefers-reduced-motion:reduce) { .cb-barra span { transition:none; } }
`;

export default function CursosBento({ cursos = EJEMPLO, onAbrir = () => {} }) {
  const ordenados = [...cursos].sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado]);

  return (
    <section className="cb">
      <style>{CSS}</style>
      <h2>Mis cursos</h2>
      {ordenados.length === 0 && <p>Todavía no tienes cursos asignados.</p>}
      <ul className="cb-grid">
        {ordenados.map((c, i) => {
          const principal = i === 0 && c.estado !== "bloqueado";
          const pct = c.temas ? Math.round((c.completados / c.temas) * 100) : 0;
          return (
            <li key={c.id} className={`cb-item ${c.estado}${principal ? " principal" : ""}`}>
              <h3>{c.titulo}</h3>
              <p>{c.descripcion}</p>
              <div className="cb-meta">{c.completados} de {c.temas} temas completados</div>
              <div className="cb-barra" role="progressbar" aria-label={`Progreso de ${c.titulo}`}
                aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                <span style={{ width: `${pct}%` }} />
              </div>
              <button type="button" disabled={c.estado === "bloqueado"} onClick={() => onAbrir(c)}>
                {ACCION[c.estado]}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
