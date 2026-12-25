# Kịch bản điện thoại cho Song Nguyệt: cài zip bằng nút Cài mod của game, nhập tông, xem hộp thoại và tiếng. python thu_dien_thoai.py <android|ios> <thư mục ảnh> <thư mục zip> kich_ban/beta_dien_thoai.py
bam("^\\s*Cấu hình$"); p.wait_for_timeout(700); bam("^\\s*Mods$"); p.wait_for_timeout(900); bam("^\\s*Cài mod$"); p.wait_for_timeout(700)
p.locator("xpath=//button[contains(.,'Chọn tệp .zip')]/following-sibling::input[@type='file']").last.set_input_files(f"{ZIP}/song_nguyet.zip")
for _ in range(60):
    if p.evaluate("()=>{const b=[...document.querySelectorAll('button')].filter(x=>x.getClientRects().length&&!x.disabled),i=b.findLastIndex(x=>x.textContent.trim()==='Thôi');if(i<1||b[i-1].textContent.trim()!=='Cài')return false;b[i-1].click();return true}"): break
    p.wait_for_timeout(250)
else: raise SystemExit("HỎNG: không thấy hộp hỏi cài mod")
p.wait_for_timeout(2000); p.reload(); p.wait_for_function("window.tuTien?.phase==='ready'&&!!window.songNguyet", timeout=30000)
p.evaluate("async()=>{await window.tuTien.game.newRun({difficulty:'normal',seed:'soi'})}"); p.wait_for_timeout(1500); p.touchscreen.tap(200, 640); p.wait_for_timeout(300)
p.evaluate("()=>{const t=window.tuTien,w=t.game.env.world,s=w.slots.find(s=>!s.an&&w.info(s.id).diaDanh?.loai==='tong_mon');t.game.act(c=>{t.src['core/progress/tong_mon'].vaoTongMon(c,s.id);c.run.viTri=c.run.oNoi=s.id;return 'khong_tick'})}")
p.wait_for_selector(".sn-hop", timeout=15000); p.wait_for_timeout(600); noi("tiếng", p.evaluate("""async () => { const a = window.songNguyet.dangPhat; if (!a) return ['chưa phát']; const c = a.ra.context, n = c.createAnalyser(), b = new Float32Array(n.fftSize); a.ra.connect(n); let to = 0; for (let i = 0; i < 12; i++) { n.getFloatTimeDomainData(b); to = Math.max(to, ...b.map(Math.abs)); await new Promise((k) => setTimeout(k, 50)); } return [c.state, a.to, +to.toFixed(3), +a.nguon.buffer.duration.toFixed(1)]; }"""))
p.wait_for_timeout(1800); chup("gap"); noi("kiểu hộp", p.evaluate("()=>[getComputedStyle(document.querySelector('.sn-hop')).position,...[...document.querySelectorAll('.sn-hinh img')].map(x=>x.naturalWidth)]"))
# Safari: game phóng to giao diện bằng CSS zoom nên toạ độ của playwright lệch. Đo trong trang xem nút có bị gì che, rồi bấm.
def an(i=0): r = p.evaluate("(i)=>{const b=document.querySelectorAll('.sn-nut button')[i],q=b.getBoundingClientRect(),t=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);b.click();return [t===b,t?.className,b.textContent,q.left,q.top,q.width,q.height,getComputedStyle(document.documentElement).zoom,getComputedStyle(document.body).zoom,innerWidth]}", i); noi("nút không bị che" if r[0] else "HỎNG nút bị che", r)
p.wait_for_selector(".sn-nut button.tiep"); an(); p.wait_for_selector(".sn-nut button:nth-child(2)"); p.wait_for_timeout(300); an(1); p.wait_for_timeout(2500); chup("dap")
p.wait_for_selector(".sn-hop[data-noi=ai] .sn-nut button.tiep"); an(); p.wait_for_function("document.querySelector('.sn-hop')?.dataset.ai==='dao'", timeout=8000); noi("ĐẠT", p.evaluate("()=>JSON.stringify(window.tuTien.state().run.modData.song_nguyet)"))
