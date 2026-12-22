// CÁCH RA ĐÒN, dùng chung cho người chơi và quái. Thêm kiểu mới: thêm một hàm vào SHAPES rồi gọi bằng shape.type.
// Mỗi hàm nhận (api, u, atk, s): u người ra đòn, atk đòn đã tính sẵn, s mục shape trong data.
// api: aim(u) góc ngắm, aimPoint(u), targets(u), inCircle(u, x, y, r), strike(u, mục tiêu, atk, góc, push), after(giây, hàm), sees(a, b) giữa hai điểm có thông không,
// reach(x, y, góc, dài) đi được bao xa thì chạm vật cản, bolt(…), zone(…), beam(…), look(…)

const rad = (deg) => (deg ?? 0) * Math.PI / 180;

/** Trường nào của shape bắt buộc phải có. Bộ kiểm tra dữ liệu dùng bảng này. */
export const REQUIRED = {
  arc: ['range', 'angle'],
  bolt: ['image', 'speed', 'size'],
  charge: ['speed', 'seconds', 'width'],
  blast: ['at', 'radius', 'delay'],
  beam: ['range', 'width', 'delay'],
  buff: ['effect', 'seconds'],
  chain: ['range', 'bounces', 'reach'],
  rally: ['radius'],
};

export const SHAPES = {
  /** Chém quạt trước mặt. */
  arc(api, u, atk, s) {
    const a = api.aim(u);
    if (s.lunge) { u.vx += Math.cos(a) * s.lunge; u.vy += Math.sin(a) * s.lunge; }
    api.look(atk, 'cast', { x: u.x, y: u.y, angle: a, size: s.range });
    for (const t of api.targets(u)) {
      const d = Math.hypot(t.x - u.x, t.y - u.y), off = Math.atan2(t.y - u.y, t.x - u.x) - a;
      const inside = Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < rad(s.angle) / 2;
      if (d < s.range + t.r && (inside || d < u.r + t.r) && api.sees(u, t)) api.strike(u, t, atk, a, s.push);
    }
  },
  /**
   * Đạn bay. count và spread (độ) để bắn chùm, spread 360 là bắn vòng. pierce: xuyên địch.
   * grow: tới cuối đường bay thì to gấp mấy lần (sóng). seek: mỗi giây bẻ hướng được bao nhiêu độ về phía mục tiêu gần chỗ ngắm nhất.
   * upright: hình đứng thẳng, không quay theo hướng bay. still: bảng khung là nhiều hình rời, mỗi viên giữ một hình.
   * Hình đi theo đạn ở look.fly (gọi đều đặn, at.age là tuổi của đạn, at.thing là viên đạn), lúc đạn hết đường ở look.end.
   */
  bolt(api, u, atk, s) {
    const a = api.aim(u), n = s.count ?? 1, full = s.spread === 360;
    api.look(atk, 'cast', { x: u.x, y: u.y, angle: a, size: s.size });
    for (let i = 0; i < n; i++) {
      const k = n === 1 ? 0 : full ? i / n : i / (n - 1) - 0.5;
      api.bolt(u, atk, a + rad(s.spread) * k, { ...s, turn: rad(s.turn), spin: rad(s.spin), seek: rad(s.seek) });
    }
  },
  /**
   * Tia thẳng trúng tức thì, dừng ở vật cản. width: bề ngang, pierce: trúng cả hàng, bỏ trống thì chỉ trúng người gần nhất.
   * delay: giây báo trước, hướng chốt từ lúc ra chiêu. Địch để 0 vì lúc lấy đà đã có vạch báo. Hình của tia ở look.link, nhận at.from và at.to.
   */
  beam(api, u, atk, s) {
    const a = api.aim(u), cos = Math.cos(a), sin = Math.sin(a);
    api.look(atk, 'cast', { x: u.x, y: u.y, angle: a, size: s.range });
    const fire = () => {
      if (u.hp <= 0) return;
      const long = api.reach(u.x, u.y, a, s.range), on = [];
      for (const t of api.targets(u)) {
        const dx = t.x - u.x, dy = t.y - u.y, along = dx * cos + dy * sin;
        if (along > 0 && along < long + t.r && Math.abs(dy * cos - dx * sin) < s.width / 2 + t.r && api.sees(u, t)) on.push([along, t]);
      }
      on.sort((x, y) => x[0] - y[0]);
      const hit = s.pierce ? on : on.slice(0, 1), stop = s.pierce || !hit.length ? long : hit[0][0], from = { x: u.x + cos * u.r, y: u.y + sin * u.r }, to = { x: u.x + cos * stop, y: u.y + sin * stop };
      api.look(atk, 'link', { ...from, from, to, angle: a, size: s.width });
      for (const [, t] of hit) api.strike(u, t, atk, a, s.push);
    };
    if (s.delay > 0) api.beam(u, a, s, atk.color, fire); else fire();
  },
  /** Lao thẳng, trúng mọi mục tiêu trên đường. safe: lúc lao không trúng đòn. */
  charge(api, u, atk, s) {
    const a = api.aim(u);
    api.look(atk, 'cast', { x: u.x, y: u.y, angle: a, size: s.width });
    u.charge = { a, left: s.seconds, hit: new Set(), atk, s: { ...s, turn: rad(s.turn) } };
    if (s.safe) u.safe = Math.max(u.safe, s.seconds + 0.02);
  },
  /**
   * Nổ vùng có vòng báo trước. at: 'self' quanh mình và đi theo, 'aim' tại chỗ ngắm.
   * look.cast nhận at.wait: còn mấy giây thì nổ, at.from: người ra đòn, at.thing: người mà vùng nổ đi theo.
   * pull: tốc độ kéo người quanh đó vào tâm trước khi nổ. stay: hình còn lại mấy giây sau khi nổ, chỉ để nhìn (look.boom nhận ở at.stay).
   */
  blast(api, u, atk, s) {
    const p = s.at === 'self' ? u : api.aimPoint(u, s.delay);
    api.look(atk, 'cast', { x: p.x, y: p.y, angle: 0, size: s.radius, wait: s.delay, from: u, thing: s.at === 'self' ? u : undefined });
    api.zone(p.x, p.y, s.radius, s.delay, atk.color, (z) => {
      api.look(atk, 'boom', { x: z.x, y: z.y, angle: 0, size: s.radius, stay: s.stay ?? 0 });
      if (u.hp > 0) for (const t of api.inCircle(u, z.x, z.y, z.r)) api.strike(u, t, atk, Math.atan2(t.y - z.y, t.x - z.x), s.push);
    }, s.at === 'self' ? u : null, u, s.pull);
  },
  /**
   * Tia giật trúng ngay con gần hướng ngắm nhất, rồi nảy sang con khác. bounces: số lần nảy, reach: tầm mỗi lần nảy,
   * falloff: mỗi lần nảy còn bao nhiêu sát thương, aimWidth: ngắm lệch bao xa vẫn trúng, gap: giây giữa hai lần nảy.
   * burst: bán kính vụ nổ thêm ở con cuối cùng, burstPower: phần uy lực của nó (hình ở look.boom).
   * burstDelay: giây từ lúc trúng con cuối tới lúc nổ, bỏ trống thì bằng gap. Hình báo trước trong lúc chờ ở look.gather.
   * Hình của tia nằm ở look.link, nhận at.from và at.to.
   */
  chain(api, u, atk, s) {
    const a = api.aim(u), cos = Math.cos(a), sin = Math.sin(a), hit = new Set();
    const hand = { x: u.x + cos * u.r * 1.4, y: u.y + sin * u.r * 1.4 };
    api.look(atk, 'cast', { ...hand, angle: a, size: s.range });
    let first = null, best = Infinity;
    for (const t of api.targets(u)) {
      const dx = t.x - u.x, dy = t.y - u.y, along = dx * cos + dy * sin, off = Math.abs(dy * cos - dx * sin) - t.r;
      if (along < 0 || along > s.range + t.r || off > (s.aimWidth ?? 40) || !api.sees(u, t)) continue;
      const score = along + Math.max(0, off) * 3;
      if (score < best) { best = score; first = t; }
    }
    const link = (from, to) => api.look(atk, 'link', { x: from.x, y: from.y, from, to, angle: Math.atan2(to.y - from.y, to.x - from.x), size: s.reach });
    if (!first) { const far = api.reach(u.x, u.y, a, s.range); link(hand, { x: u.x + cos * far, y: u.y + sin * far }); return; } // trượt: tia dừng ở vật cản
    const jump = (from, to, n) => {
      if (u.hp <= 0 || to.hp <= 0) return;
      hit.add(to); link(from, to);
      const spot = { x: to.x, y: to.y }; // con này có thể chết ngay, giữ chỗ để tia nảy tiếp
      api.strike(u, to, { ...atk, power: atk.power * (s.falloff ?? 1) ** n }, Math.atan2(to.y - from.y, to.x - from.x), s.push);
      const gap = s.gap ?? 0.07, place = () => (to.gone ? spot : { x: to.x, y: to.y });
      const explode = () => {
        if (u.hp <= 0) return;
        const p = place();
        api.look(atk, 'boom', { ...p, angle: 0, size: s.burst });
        for (const t of api.inCircle(u, p.x, p.y, s.burst)) api.strike(u, t, { ...atk, power: atk.power * (s.burstPower ?? 1), look: undefined }, Math.atan2(t.y - p.y, t.x - p.x));
      };
      const end = (passed) => { // passed: giây đã trôi qua từ lúc trúng con cuối
        if (!s.burst || u.hp <= 0) return;
        api.look(atk, 'gather', { ...place(), angle: 0, size: s.burst });
        api.after(Math.max(0, (s.burstDelay ?? gap) - passed), explode);
      };
      if (n >= s.bounces) { end(0); return; }
      api.after(gap, () => {
        const near = api.targets(u).filter((t) => !hit.has(t) && api.sees(spot, t)).map((t) => [Math.hypot(t.x - spot.x, t.y - spot.y) - t.r, t]).filter(([d]) => d < s.reach).sort((x, y) => x[0] - y[0])[0];
        if (near) jump(to.gone ? spot : to, near[1], n + 1); else end(gap);
      });
    };
    jump(hand, first, 0);
  },
  /** Trợ giúp đồng đội trong vòng, kể cả mình. heal: phần khí huyết tối đa được hồi. effect, seconds, ratio: hiệu ứng ban cho. */
  rally(api, u, atk, s) {
    api.look(atk, 'cast', { x: u.x, y: u.y, angle: 0, size: s.radius });
    for (const t of api.allies(u)) {
      if (Math.hypot(t.x - u.x, t.y - u.y) > s.radius + t.r) continue;
      if (s.heal && t.hp < t.maxHp) api.heal(t, t.maxHp * s.heal);
      if (s.effect) api.addEffect(t, { kind: s.effect, seconds: s.seconds ?? 5, ratio: s.ratio ?? 0 }, u);
    }
  },
  /** Tự ban hiệu ứng cho mình. Hiệu ứng absorb nhận lượng thuẫn = uy × pháp lực, hoặc part × khí huyết tối đa nếu ghi part. */
  buff(api, u, atk, s) {
    api.look(atk, 'cast', { x: u.x, y: u.y, angle: 0, size: u.r });
    api.addEffect(u, { kind: s.effect, seconds: s.seconds, ratio: s.ratio ?? 0, amount: s.part ? u.maxHp * s.part : api.damage(u, atk) }, u);
  },
};
