// Bảng thông tin trong trận: khí huyết, linh lực, ô chiêu, tên quái. perf đo hiệu năng cho bản dev.
import { clamp, el, hex, fmt, keyName } from './util.js';

export function makeHud(c) {
  const { tt, hero, hud, game, urlOf, skills, costOf } = c;
  const { EFFECTS } = c.data;

  const perf = {
    gaps: [], cpu: [], all: 0, sum: 0, worst: 0,
    reset() { this.gaps = []; this.cpu = []; this.all = this.sum = this.worst = 0; },
    add(gap, cpu) { this.gaps.push(gap); this.cpu.push(cpu); if (this.gaps.length > 240) { this.gaps.shift(); this.cpu.shift(); } this.all++; this.sum += gap; },
    read() {
      if (!this.gaps.length) return { fps: 0, low: 0, cpu: 0 };
      const avg = this.gaps.reduce((a, b) => a + b, 0) / this.gaps.length, bad = [...this.gaps].sort((a, b) => b - a)[Math.floor(this.gaps.length * 0.01)];
      return { fps: 1000 / avg, low: 1000 / bad, cpu: this.cpu.reduce((a, b) => a + b, 0) / this.cpu.length };
    },
  };

  // --- hình của HUD: CSS dùng qua biến vì địa chỉ hình đổi theo bản ---
  for (const n of ['thanh_nen', 'thanh_mau', 'thanh_linh_luc', 'dai_chieu', 'o_chieu']) hud.style.setProperty(`--hud-${n}`, `url("${new URL(urlOf(`img/hud/${n}.webp`), location.href)}")`);

  // --- bảng thông tin ---
  const meBox = el('div', 'dt-me'), name = el('b', '', hero.ten ?? 'Ngươi');
  const bar = (cls) => { const b = el('div', `dt-bar ${cls}`), i = el('i'), s = el('span'); b.append(i, s); return { b, set(k, t) { i.style.setProperty('--k', clamp(k, 0, 1)); if (s.textContent !== t) s.textContent = t; } }; };
  const hpBar = bar('mau'), spBar = bar('linh'), fxRow = el('div', 'dt-fx');
  meBox.append(name, hpBar.b, spBar.b, fxRow);
  const foeBox = el('div', 'dt-foe'), foeName = el('b'), foeHp = el('small', 'dt-foehp');
  const round = el('i', 'dt-round'); round.title = 'Hết vòng là sang hiệp mới'; // trận thật: hồi chiêu và hiệu ứng đều tính theo hiệp
  if (c.tran) { foeBox.append(round); meBox.append(c.tran.petBox); }
  foeBox.append(foeName, foeHp);
  const top = el('div', 'dt-top'), pauseBtn = el('button', '', 'Tạm dừng (Esc)');
  pauseBtn.onclick = () => c.showMenu();
  top.append(pauseBtn);
  const SHORT = { mouse: 'Chuột', Mouse1: 'C.giữa', Mouse2: 'C.phải' }; // ô chiêu hẹp
  const skillRow = el('div', 'dt-skills');
  const slot = (icon, label, title) => {
    const b = el('div', 'dt-skill'), img = el('img'), i = el('i'), name = el('small', '', label), left = el('em'), cost = el('u'); img.src = icon; img.alt = '';
    b.append(img, i, left, cost, name); b.title = title; skillRow.append(b);
    const put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
    return {
      b, /** Đổi hình và tên của ô. */ face(url, text) { if (b.title === text) return; b.title = text; img.src = url; },
      set(k, lack) { i.style.transform = `scaleY(${clamp(k, 0, 1)})`; b.classList.toggle('lack', lack); },
      /** Trận thật: số giây còn hồi, giá, và vì sao chưa dùng được (kind: cool, lack, lock). */
      tell({ left: s, kind, on, ask }, price, key) { b.hidden = key === 'Esc'; put(name, SHORT[key] ?? keyName(key)); put(left, s > 0 ? String(Math.ceil(s)) : ''); put(cost, price); b.dataset.kind = kind ?? ''; b.classList.toggle('on', !!on); b.classList.toggle('ask', !!ask); },
    };
  };
  const slots = skills.map((s) => slot(s.def.iconUrl ?? urlOf(s.def.icon), s.key === 'mouse' ? 'Chuột' : s.label, s.name));
  const dashSlot = slot(tt.assets.get('skill', 'dang.u_anh') ?? '/img/chieu/dang/u_anh.webp', 'Space', 'Lướt né');
  const extras = (c.tran?.specials ?? []).map((k) => { const s = slot(urlOf(k.icon), k.label, k.name); s.b.classList.add('act'); s.b.onclick = k.use; return [k, s]; });
  hud.append(meBox, foeBox, top, skillRow);
  const trainingText = () => {
    const sum = game.foes.reduce((n, f) => n + (f.taken ?? 0), 0), on = [...new Set(game.foes.flatMap((f) => Object.keys(f.effects)))].map((k) => EFFECTS[k].name).join(', ');
    return `Đã gây ${fmt(sum)} sát thương${on ? ` · ${on}` : ''}`;
  };
  let hudT = 0;
  const drawHud = (dt) => {
    if (!game.me) return;
    for (let i = 0; i < skills.length; i++) slots[i].set(game.me.cds[i] / skills[i].def.cooldown, !c.tran && !game.mode?.training && game.me.spirit < costOf(skills[i]));
    if (c.tran) round.style.setProperty('--k', c.tran.phase());
    dashSlot.set(game.me.dashCd / game.me.dashEvery, false);
    if ((hudT += dt) < 0.1) return;
    hudT = 0;
    if (c.tran) {
      c.tran.drawInfo();
      skills.forEach((s, i) => { if (s.basic) slots[i].face(s.def.iconUrl ?? urlOf(s.def.icon), s.name); });
      skills.forEach((s, i) => slots[i].tell(c.tran.slotState(i), s.cost ? String(Math.round(s.cost * 10) / 10) : '', s.key));
      for (const [k, s] of extras) { const now = k.state(); s.tell(now, now.cost ?? '', k.key); s.b.title = now.why ? `${k.name} (${now.why})` : k.name; }
    }
    const wall = game.me.shield ?? Object.values(game.me.effects).reduce((n, e) => n + e.amount, 0);
    hpBar.set(game.me.hp / game.me.maxHp, `Khí huyết ${fmt(game.me.hp)} / ${fmt(game.me.maxHp)}${wall > 0 ? ` (+${fmt(wall)} thuẫn)` : ''}`);
    spBar.set(game.me.spirit / game.me.spiritMax, `Linh lực ${game.me.spirit.toFixed(1)} / ${fmt(game.me.spiritMax)}`);
    const list = Object.entries(game.me.effects).map(([k, e]) => [EFFECTS[k], `${e.stacks > 1 ? ` ×${e.stacks}` : ''} ${Math.ceil(e.left)}s`]);
    fxRow.replaceChildren(...list.map(([e, t]) => { const b = el('b', '', e.name + t); b.style.background = hex(e.color); return b; }));
    if (c.tran) {
      for (const n of c.tran.statuses(c.tran.s.ta)) { const b = el('b', '', n); b.style.background = '#5a5348'; fxRow.append(b); }
      const lead = game.chief?.hp > 0 ? game.chief : game.foes.length === 1 ? game.foes[0] : null, on = lead ? c.tran.statuses(lead.st) : [];
      const info = lead ? `${fmt(lead.hp)} / ${fmt(lead.maxHp)}${on.length ? ` · ${on.join(', ')}` : ''}` : '', bar = lead && lead === game.chief; // chỉ trùm có thanh ở đầu màn để đặt số lên
      foeName.textContent = `${c.tran.title()} · ${lead ? lead.name : `Còn ${game.foes.length} địch`}${info && !bar ? ` · ${info}` : ''}`;
      foeHp.textContent = bar ? info : '';
      return;
    }
    const boss = game.foes.length === 1 && game.mode?.foes[0][1] === 1 ? game.foes[0] : null, big = game.chief?.hp > 0;
    foeName.textContent = big ? game.chief.name : boss ? boss.name : game.mode?.training ? trainingText() : game.foes.length ? `Còn ${game.foes.length} quái` : '';
    foeHp.textContent = big ? `${fmt(game.chief.hp)} / ${fmt(game.chief.maxHp)}` : '';
  };
  return { perf, drawHud };
}
