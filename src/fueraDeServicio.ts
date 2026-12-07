// Cartel de "fuera de servicio" (07/12/2026, pedido explicito del usuario).
//
// Es una SIMULACION de error: no hay ningun fallo, la pagina esta bien. Al
// entrar sale una ventana grande estilo error de escritorio ("Error 404"), que
// tapa y bloquea toda la pagina y NO se puede cerrar (ni X, ni Esc, ni tocar
// afuera). Se va sola cuando la persona sale de la pagina.
//
// PARA SACARLO: borrar la linea `import "./fueraDeServicio";` de main.tsx
// (este archivo puede quedar o borrarse; sin el import no hace nada).

const ESTILOS = `
.fds-capa{position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.45);display:grid;place-items:center;padding:16px;font-family:"Segoe UI",Tahoma,Arial,sans-serif}
.fds-ventana{width:min(560px,100%);background:#f0f0f0;border:1px solid #1c3f94;box-shadow:0 18px 60px rgba(0,0,0,.55),inset 0 0 0 1px #fff;border-radius:8px 8px 0 0;overflow:hidden;user-select:none;-webkit-user-select:none;color:#222}
.fds-titulo{display:flex;align-items:center;justify-content:space-between;padding:0 0 0 12px;height:38px;background:linear-gradient(180deg,#3b7bdc 0%,#1f55b8 50%,#1a49a0 100%);color:#fff;font-weight:600;font-size:15px;text-shadow:0 1px 1px rgba(0,0,0,.45)}
.fds-x{width:46px;height:100%;display:grid;place-items:center;background:linear-gradient(180deg,#d98b7e,#b9503f);border-left:1px solid rgba(0,0,0,.25);font-size:18px;line-height:1;opacity:.45;cursor:not-allowed}
.fds-ventana.fds-parpadeo .fds-titulo{animation:fds-parpadeo .35s steps(2) 3}
@keyframes fds-parpadeo{50%{background:#b9b9b9;color:#444;text-shadow:none}}
.fds-cuerpo{display:flex;gap:20px;padding:28px 28px 22px;background:#fff;align-items:flex-start}
.fds-icono{flex:none;width:56px;height:56px}
.fds-texto h2{margin:0 0 10px;font-size:21px;font-weight:700;color:#111}
.fds-texto p{margin:0 0 8px;font-size:16px;line-height:1.4;color:#222}
.fds-codigo{margin-top:12px;font-family:Consolas,"Courier New",monospace;font-size:13px;color:#666}
.fds-pie{display:flex;justify-content:flex-end;gap:10px;padding:14px 18px;background:#f0f0f0;border-top:1px solid #dfdfdf}
.fds-pie button{min-width:108px;height:34px;border:1px solid #adadad;border-radius:3px;background:linear-gradient(180deg,#f2f2f2,#dcdcdc);font:inherit;font-size:15px;color:#8a8a8a;cursor:not-allowed}
@media (max-width:480px){.fds-cuerpo{padding:20px 16px;gap:14px}.fds-icono{width:44px;height:44px}.fds-texto h2{font-size:18px}.fds-texto p{font-size:15px}}
`;

const HTML = `
<div class="fds-ventana" id="fds-ventana" role="alertdialog" aria-modal="true" aria-labelledby="fds-t" aria-describedby="fds-d">
  <div class="fds-titulo"><span id="fds-t">Error del sistema</span><div class="fds-x" aria-hidden="true">&#10005;</div></div>
  <div class="fds-cuerpo">
    <svg class="fds-icono" viewBox="0 0 56 56" aria-hidden="true">
      <defs><radialGradient id="fds-rg" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ff8a80"/><stop offset=".55" stop-color="#e53935"/><stop offset="1" stop-color="#a30f0f"/></radialGradient></defs>
      <circle cx="28" cy="28" r="26" fill="url(#fds-rg)" stroke="#8c0d0d" stroke-width="2"/>
      <path d="M18 18 L38 38 M38 18 L18 38" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    </svg>
    <div class="fds-texto" id="fds-d">
      <h2>Error 404</h2>
      <p>Este sitio est&aacute; <b>fuera de servicio</b> por el momento.</p>
      <p>No se pudo completar la operaci&oacute;n. Intent&aacute; de nuevo m&aacute;s tarde.</p>
      <div class="fds-codigo">C&oacute;digo: 0x80070194 &middot; SERVICIO_NO_DISPONIBLE</div>
    </div>
  </div>
  <div class="fds-pie"><button type="button" disabled>Aceptar</button><button type="button" disabled>Cancelar</button></div>
</div>
`;

function mostrarCartel() {
  const style = document.createElement("style");
  style.textContent = ESTILOS;
  document.head.appendChild(style);

  const capa = document.createElement("div");
  capa.className = "fds-capa";
  capa.innerHTML = HTML;
  document.body.appendChild(capa);
  document.body.style.overflow = "hidden";

  // Lo de atras queda inerte: no se puede tocar ni llegar con Tab.
  const root = document.getElementById("root");
  if (root) root.setAttribute("inert", "");

  const ventana = capa.querySelector<HTMLElement>("#fds-ventana");
  const avisar = () => {
    if (!ventana) return;
    ventana.classList.remove("fds-parpadeo");
    void ventana.offsetWidth;
    ventana.classList.add("fds-parpadeo");
  };
  // Tocar afuera o la X apagada: parpadea la barra de titulo, nada mas.
  capa.addEventListener("pointerdown", (event) => {
    const target = event.target as HTMLElement;
    if (target === capa || target.closest(".fds-x")) avisar();
  });
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" || event.key === "Tab" || event.key === "Enter") {
        event.preventDefault();
        avisar();
      }
    },
    true
  );
  capa.addEventListener("contextmenu", (event) => event.preventDefault());

  // Si algo lo saca del DOM, vuelve a ponerlo.
  new MutationObserver(() => {
    if (!document.body.contains(capa)) document.body.appendChild(capa);
  }).observe(document.body, { childList: true });
}

if (document.body) mostrarCartel();
else window.addEventListener("DOMContentLoaded", mostrarCartel);
