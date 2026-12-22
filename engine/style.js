// Kiểu dáng của khung đấu trường.
export const CSS = `
.dt { position: fixed; inset: 0; z-index: 9000; background: #e6dcc3; color: var(--muc); user-select: none; overflow: hidden; }
.dt canvas { position: absolute; inset: 0; cursor: crosshair; }
.dt-hud { position: absolute; inset: 0; pointer-events: none; }
.dt button { pointer-events: auto; font: inherit; color: var(--muc); background: var(--giay); border: 1px solid var(--vien-hud); border-radius: 3px; padding: 6px 12px; cursor: pointer; }
.dt button:hover { border-color: var(--chu-do); }
.dt button:focus-visible { outline: 2px solid var(--chu-do); outline-offset: 1px; }
.dt button[aria-pressed=true] { color: var(--giay); background: var(--chu-do); border-color: var(--chu-do); }
.dt-me { position: absolute; left: 20px; top: 16px; width: 280px; }
.dt-bar { position: relative; height: 18px; margin-top: 6px; background: rgba(43,43,43,.14); border-radius: 2px; overflow: hidden; font-size: 12px; line-height: 18px; }
.dt-bar i { position: absolute; inset: 0; transform-origin: left; background: var(--c); }
.dt-bar span { position: relative; padding: 0 8px; color: #fff; text-shadow: 0 0 3px #000, 0 0 2px #000; font-variant-numeric: tabular-nums; }
.dt-fx { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; min-height: 22px; }
.dt-fx b { font-weight: 500; font-size: 12px; padding: 1px 7px; color: #fff; border-radius: 2px; }
.dt-top { position: absolute; right: 20px; top: 16px; display: flex; gap: 8px; align-items: center; }
.dt-perf { font-size: 12px; text-align: right; font-variant-numeric: tabular-nums; line-height: 1.5; margin-right: 6px; }
.dt-foe { position: absolute; top: 16px; left: 50%; width: min(560px, 40vw); transform: translateX(-50%); text-align: center; }
.dt-foehp { display: block; margin-top: 3px; padding-left: 14px; text-align: left; font-size: 12px; line-height: 16px; color: #fff; text-shadow: 0 0 3px #000, 0 0 2px #000; font-variant-numeric: tabular-nums; }
.dt-skills { position: absolute; bottom: 18px; left: 50%; transform: translateX(-50%); display: flex; gap: 8px; }
.dt-skill { position: relative; width: 60px; height: 60px; background: var(--giay); border: 1px solid var(--vien-hud); border-radius: 3px; overflow: hidden; }
.dt-skill img { position: absolute; inset: 7px 7px 13px 7px; width: 46px; height: 40px; object-fit: contain; }
.dt-skill i { position: absolute; inset: 0; background: rgba(43,43,43,.55); transform-origin: bottom; transform: scaleY(0); }
.dt-skill small { position: absolute; left: 0; right: 0; bottom: 0; text-align: center; font-size: 10px; line-height: 14px; background: rgba(240,233,214,.9); }
.dt-skill.lack { opacity: .5; }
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
.dt-gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 6px; margin: 0 0 14px; }
.dt-gallery button { padding: 6px 2px; font-size: 11px; text-align: center; overflow-wrap: anywhere; }
.dt-gallery img { display: block; width: 56px; height: 56px; margin: 0 auto 4px; object-fit: contain; }
.dt-actions { display: flex; flex-wrap: wrap; gap: 8px; }
`;
