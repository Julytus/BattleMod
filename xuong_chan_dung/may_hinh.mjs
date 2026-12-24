// Máy chủ hình giả cho bản gộp lúc thử: node may_hinh.mjs <thư mục du_lieu>, cổng 47123 (đổi bằng biến CONG_HINH).
import http from 'node:http';import fs from 'node:fs';const D=process.argv[2];
http.createServer(async(q,r)=>{const f=D+'/'+q.url.slice(1).replace(/[^\w.]/g,'');r.setHeader('access-control-allow-origin','*');if(!fs.existsSync(f)||!q.url.endsWith('.bin')){r.statusCode=404;return r.end()}const b=fs.readFileSync(f);for(let i=0;i<b.length;i+=1<<20){r.write(b.subarray(i,i+(1<<20)));await new Promise(k=>setTimeout(k,60))}r.end()}).listen(+(process.env.CONG_HINH??47123),'127.0.0.1');
