// Kiểu dáng của khung đấu trường.
export const CSS = `
.dt { position: fixed; inset: 0; z-index: 9000; background: #e6dcc3; color: var(--muc); user-select: none; overflow: hidden; }
.dt canvas { position: absolute; inset: 0; cursor: crosshair; }
.dt-hud { position: absolute; inset: 0; pointer-events: none; }
.dt button { pointer-events: auto; font: inherit; color: var(--muc); background: var(--giay); border: 1px solid var(--vien-hud); border-radius: 3px; padding: 6px 12px; cursor: pointer; }
.dt button:hover { border-color: var(--chu-do); }
.dt button:focus-visible { outline: 2px solid var(--chu-do); outline-offset: 1px; }
.dt button[aria-pressed=true] { color: var(--giay); background: var(--chu-do); border-color: var(--chu-do); }
.dt-me { position: absolute; left: 20px; top: 16px; width: 300px; }
.dt-bar { position: relative; width: 300px; height: 26px; margin-top: 4px; background: var(--hud-thanh_nen) 0 0 / 100% 100% no-repeat; font-size: 12px; line-height: 26px; white-space: nowrap; }
.dt-bar i { position: absolute; inset: 0; background: var(--hud-thanh_mau) 0 0 / 100% 100% no-repeat; -webkit-mask-image: linear-gradient(90deg, #000 calc(var(--k, 1) * 96%), transparent calc(var(--k, 1) * 96% + 4%)); }
.dt-bar.linh { width: 230px; height: 18px; line-height: 18px; }
.dt-bar.linh i { background-image: var(--hud-thanh_linh_luc); }
.dt-bar span { position: relative; padding-left: 18px; color: #fff; text-shadow: 0 0 3px #000, 0 0 2px #000; font-variant-numeric: tabular-nums; }
.dt-fx { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; min-height: 22px; }
.dt-fx b { font-weight: 500; font-size: 12px; padding: 1px 7px; color: #fff; border-radius: 2px; }
.dt-top { position: absolute; right: 20px; top: 16px; display: flex; gap: 8px; align-items: center; }
.dt-foe { position: absolute; top: 16px; left: 50%; width: min(560px, 40vw); transform: translateX(-50%); text-align: center; }
.dt-me > b, .dt-foe > b:not(:empty) { padding: 0 7px; background: rgba(240,233,214,.78); border-radius: 2px; }
.dt-foehp { display: block; margin-top: 3px; padding-left: 14px; text-align: left; font-size: 12px; line-height: 16px; color: #fff; text-shadow: 0 0 3px #000, 0 0 2px #000; font-variant-numeric: tabular-nums; }
.dt-skills { position: absolute; bottom: 14px; left: 50%; transform: translateX(-50%); box-sizing: border-box; display: flex; align-items: center; gap: 5px; height: 66px; border: 0 solid transparent; border-width: 0 60px; border-image: var(--hud-dai_chieu) 0 130 0 130 fill / 0 60px / 0 stretch; }
.dt-skill { position: relative; width: 46px; height: 46px; background: var(--hud-o_chieu) 0 0 / 100% 100% no-repeat; }
.dt-skill img { position: absolute; left: 9px; top: 5px; width: 28px; height: 26px; object-fit: contain; filter: invert(1) sepia(.25); }
.dt-skill i { position: absolute; inset: 4px; background: rgba(6,8,8,.74); transform-origin: bottom; transform: scaleY(0); }
.dt-skill small { position: absolute; left: 0; right: 0; bottom: 4px; text-align: center; font-size: 8.5px; line-height: 11px; white-space: nowrap; color: #eadfbf; }
.dt-skill.lack img { opacity: .35; }
.dt-box { position: absolute; inset: 0; display: grid; place-items: center; background: rgba(43,43,43,.28); pointer-events: auto; }
.dt-box[hidden] { display: none; }
.dt-card { box-sizing: border-box; width: min(600px, calc(100vw - 40px)); max-height: calc(100vh - 40px); overflow: auto; padding: 24px 28px; background: var(--giay); border: 1px solid var(--vien-hud); border-radius: 4px; }
.dt-card h2 { margin: 0 0 6px; font-size: 22px; }
.dt-card p { margin: 0 0 14px; color: var(--muc-nhat); line-height: 1.5; }
.dt-modes { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.dt-modes button { text-align: left; padding: 10px 14px; }
.dt-modes small { display: block; color: var(--muc-nhat); }
.dt-set { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 14px; }
.dt-set span { min-width: 120px; }
.dt-keys { margin: 16px 0 14px; padding: 0; list-style: none; columns: 2; font-size: 13px; line-height: 1.8; }
.dt-note { position: absolute; left: 20px; bottom: 18px; max-width: min(440px, 32vw); padding: 10px 14px; white-space: pre-line; font-size: 13px; line-height: 1.5; background: var(--giay); border: 1px solid var(--chu-do); border-radius: 3px; }
.dt-note[hidden] { display: none; }
.dt-actions { display: flex; flex-wrap: wrap; gap: 8px; }
`;
