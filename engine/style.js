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
.dt-skill em { position: absolute; left: 0; right: 0; top: 7px; text-align: center; font-style: normal; font-weight: 700; font-size: 19px; color: #fff; text-shadow: 0 0 4px #000, 0 0 2px #000; font-variant-numeric: tabular-nums; }
.dt-skill u { position: absolute; right: -2px; top: -5px; padding: 0 4px; font-size: 10px; line-height: 14px; white-space: nowrap; text-decoration: none; color: #dff3ee; background: #245a50; border-radius: 7px; }
.dt-skill u:empty { display: none; }
.dt-skill[data-kind=lack] img { opacity: .4; }
.dt-skill[data-kind=lack] u { color: #fff; background: #b3261e; }
.dt-skill[data-kind=lock] img { opacity: .3; }
.dt-skill[data-kind=lock]::after { content: ''; position: absolute; left: 9px; right: 9px; top: 17px; height: 3px; background: #c4473c; transform: rotate(-38deg); border-radius: 2px; }
.dt-skill.act { pointer-events: auto; cursor: pointer; }
.dt-skill.act u { background: #6b3a1c; }
.dt-skill.on { box-shadow: 0 0 0 2px #e0a33a, 0 0 12px #e0702a; border-radius: 4px; }
.dt-skill.ask { box-shadow: 0 0 0 3px #d8362a; border-radius: 4px; }
.dt-card.dt-wide { display: flex; flex-direction: column; width: min(860px, calc(100vw - 40px)); height: min(620px, calc(100vh - 40px)); padding: 18px 22px; overflow: hidden; }
.dt-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
.dt-head h2 { margin: 0; }
.dt-head p { margin: 2px 0 12px; font-size: 13px; font-variant-numeric: tabular-nums; }
.dt button.dt-go { flex: none; padding: 9px 20px; font-weight: 600; color: var(--giay); background: var(--chu-do); border-color: var(--chu-do); }
.dt-tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--vien-hud); }
.dt .dt-tabs button { flex: 1; padding: 8px 6px; border-bottom: 0; border-radius: 3px 3px 0 0; white-space: nowrap; }
.dt kbd { display: inline-block; min-width: 9px; margin-right: 7px; padding: 0 4px; font-weight: 600; font-family: inherit; font-size: 11px; line-height: 15px; text-align: center; border: 1px solid currentColor; border-radius: 3px; opacity: .8; }
.dt-body { flex: 1; min-height: 0; overflow: auto; padding: 4px 6px 4px 0; }
.dt-body h3 { margin: 14px 0 6px; font-size: 14px; }
.dt-body h3 small { margin-left: 10px; font-weight: 400; color: var(--muc-nhat); }
.dt-card .dt-tip { margin: 10px 0 0; font-size: 13px; }
.dt-card .dt-none { margin: 60px 0; text-align: center; }
.dt-rows { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.dt button.dt-row { display: flex; align-items: center; gap: 10px; min-width: 0; min-height: 54px; padding: 6px 12px 6px 8px; text-align: left; }
.dt button.dt-row:not(.off):hover { background: rgba(155,28,28,.07); }
.dt-row-pic { position: relative; flex: none; display: grid; place-items: center; width: 40px; height: 40px; }
.dt-row-pic img { width: 40px; height: 40px; object-fit: contain; }
.dt-row-pic kbd { margin: 0; }
.dt-row-pic img + kbd { position: absolute; left: -4px; top: -4px; color: var(--giay); background: var(--chu-do); border-color: var(--giay); opacity: 1; }
.dt-row-text { flex: 1; min-width: 0; }
.dt-row-text b { display: block; font-weight: 600; line-height: 1.3; }
.dt-row-text small { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; font-size: 12px; line-height: 1.35; color: var(--muc-nhat); }
.dt-row-side { flex: none; font-weight: 600; font-variant-numeric: tabular-nums; }
.dt button.dt-row.off { cursor: not-allowed; border-style: dashed; }
.dt button.dt-row.off:hover { border-color: var(--vien-hud); }
.dt-row.off .dt-row-pic, .dt-row.off b, .dt-row.off .dt-row-side { opacity: .45; }
.dt button.dt-row[aria-pressed=true]:hover { background: var(--chu-do); }
.dt-row[aria-pressed=true] small { color: inherit; }
.dt-row.off small { color: var(--chu-do); }
.dt button.dt-row.risky { border-color: var(--chu-do); }
.dt-row.ask small { color: inherit; }
.dt-cap { min-width: 30px; padding: 3px 9px; text-align: center; font-size: 13px; color: var(--muc); background: rgba(43,43,43,.08); border: 1px solid var(--vien-hud); border-bottom-width: 3px; border-radius: 4px; }
.dt-row.ask .dt-cap { color: var(--chu-do); background: var(--giay); }
.dt-row.nokey .dt-cap { color: var(--chu-do); border-style: dashed; }
.dt button.dt-reset { margin: 16px 0 8px; }
.dt button.ask, .dt button.dt-row.ask:hover { color: var(--giay); background: var(--chu-do); border-color: var(--chu-do); }
.dt-round { display: inline-block; width: 20px; height: 20px; margin-right: 6px; vertical-align: middle; border-radius: 50%; border: 2px solid rgba(240,233,214,.9); box-sizing: border-box; background: conic-gradient(var(--chu-do) calc(var(--k, 0) * 360deg), rgba(43,43,43,.35) 0); }
.dt-pets { display: grid; gap: 3px; width: 250px; margin-top: 6px; }
.dt-pet { display: grid; grid-template-columns: 1fr auto 42px; column-gap: 8px; align-items: center; padding: 2px 7px 4px; background: rgba(240,233,214,.78); border-radius: 2px; font-size: 12px; line-height: 16px; }
.dt-pet b { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dt-pet small { font-size: 11px; font-variant-numeric: tabular-nums; }
.dt-pet i { grid-row: 2; grid-column: 1 / 3; height: 4px; border-radius: 2px; background: linear-gradient(90deg, #2e6b5a calc(var(--k, 0) * 100%), rgba(43,43,43,.22) 0); }
.dt-pet.low i { background: linear-gradient(90deg, #b3261e calc(var(--k, 0) * 100%), rgba(43,43,43,.22) 0); }
.dt-pet.off { opacity: .72; }
.dt-pet button { grid-column: 3; grid-row: 1 / 3; padding: 1px 0; font-size: 12px; }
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
.dt-items { position: absolute; bottom: 84px; left: 50%; transform: translateX(-50%); display: flex; gap: 6px; font-size: 12px; white-space: nowrap; }
.dt-items span { padding: 1px 8px; background: rgba(240,233,214,.85); border: 1px solid var(--vien-hud); border-radius: 2px; }
.dt-log { position: absolute; left: 20px; bottom: 122px; width: min(330px, 26vw); font-size: 12px; line-height: 1.45; color: var(--muc); }
.dt-log div { padding: 1px 7px; background: rgba(240,233,214,.62); }
.dt-end { position: absolute; left: 0; right: 0; top: 34%; text-align: center; font-size: 52px; font-weight: 700; color: var(--chu-do); text-shadow: 0 0 12px #efe6cf, 0 0 4px #efe6cf; }
.dt-cover { position: fixed; inset: 0; z-index: 8999; display: grid; place-items: center; background: #e6dcc3; color: var(--muc); font-size: 20px; }
.dt-actions { display: flex; flex-wrap: wrap; gap: 8px; }
`;
