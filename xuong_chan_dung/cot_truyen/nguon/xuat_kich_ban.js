const fs=require('fs'),d=require('docx');
const {Document,Packer,Paragraph:P,TextRun:T,Table,TableRow,TableCell,WidthType:W,ShadingType,HeadingLevel:H,LevelFormat,AlignmentType:A,BorderStyle,Footer,PageNumber}=d;
const F='Times New Roman',MAU='7A2E1F',R=9866;
const TEN={TD:['Tuyết Dao','2B5C8A'],KT:['Khuynh Thành','A3352B'],MO:['Mộ trưởng lão','5A4A2F'],ME:['Bạn','3B6B3B'],GIA:['Người dân','555555'],QS:['Quản sự','555555'],HAU:['Người hầu','555555']};
const chu=(s,o={})=>s.split('**').map((t,i)=>new T({text:t,bold:i%2===1||o.bold,size:o.size,color:o.color,italics:o.italics}));
const p=(s,o={})=>new P({children:chu(s,o),...o.p}),h1=(s,ngat)=>new P({heading:H.HEADING_1,pageBreakBefore:!!ngat,children:[new T(s)]}),h2=s=>new P({heading:H.HEADING_2,children:[new T(s)]});
const g=s=>new P({numbering:{reference:'g',level:0},children:chu(s)}),so=s=>new P({numbering:{reference:'s',level:0},children:chu(s)});
const vien={style:BorderStyle.SINGLE,size:4,color:'C9B79C'},B={top:vien,bottom:vien,left:vien,right:vien};
const bang=(co,hang,dau=true)=>{const t=co.reduce((a,b)=>a+b);co=co.map(x=>Math.round(x*R/t));return new Table({width:{size:co.reduce((a,b)=>a+b),type:W.DXA},columnWidths:co,rows:hang.map((r,i)=>new TableRow({tableHeader:dau&&i===0,cantSplit:true,children:r.map((c,k)=>new TableCell({width:{size:co[k],type:W.DXA},borders:B,margins:{top:50,bottom:50,left:100,right:100},shading:(dau?i===0:k===0)?{type:ShadingType.CLEAR,fill:'EFE4D0',color:'auto'}:undefined,children:[new P({spacing:{after:0,line:256},keepNext:!dau,children:chu(c,{bold:dau?i===0:k===0,size:22})})]}))}))});};
const cach=()=>new P({spacing:{after:40},children:[]});
// --- đọc kịch bản ---
const chuong=[];let ev;
for(const l of fs.readFileSync('kb.txt','utf8').split(/\r?\n/)){ if(!l.trim())continue;
  if(l.startsWith('# '))chuong.push({ten:l.slice(2),ev:[]});
  else if(l.startsWith('## ')){const [ten,kieu]=l.slice(3).split(' | ');ev={ten,kieu,dong:[]};chuong.at(-1).ev.push(ev);}
  else if(l.startsWith('@ ')){if(!ev.noi)ev.noi=l.slice(2);else ev.khi=l.slice(2);}
  else ev.dong.push(l);}
const than=[];
for(const [i,c] of chuong.entries()){ than.push(h1(c.ten,i===0));
  for(const e of c.ev){ than.push(h2(e.ten)); const tr=e.dong.find(x=>x.startsWith('^ '));
    than.push(bang([20,112],[['Ở đâu',e.noi],['Khi nào',e.khi],['Kiểu hiện',e.kieu+(tr?'. Tranh: '+tr.slice(2).toLowerCase():'')]],false),cach());
    let trong=false;
    for(const l of e.dong){ const k=l[0],s=l.slice(2),ind=trong?{indent:{left:480}}:{};
      if(k==='^')continue;
      if(k==='~'){const dk=/^(Nếu|TL\d)/.test(s);than.push(p(s,{color:dk?MAU:'444444',italics:!dk,bold:dk&&s.endsWith(':'),p:{...ind,keepNext:dk&&s.endsWith(':')}}));}
      else if(k==='?'){trong=true;const [c1,hq]=s.split(' | ');than.push(new P({keepNext:true,spacing:{before:120,after:70},border:{left:{style:BorderStyle.SINGLE,size:18,color:'B08D57',space:8}},indent:{left:240},children:[new T({text:c1,bold:true}),...(hq?[new T({text:'   ['+hq+']',size:21,color:'7A6A4F'})]:[])]}));}
      else if(k==='='){trong=false;than.push(p(s,{bold:true,color:MAU,p:{spacing:{before:140,after:70},keepNext:true}}));}
      else if(k==='!'){trong=false;than.push(new P({spacing:{before:120,after:120},shading:{type:ShadingType.CLEAR,fill:'F3EEE4',color:'auto'},children:[new T({text:'Sau đó: ',bold:true,size:22}),new T({text:s,size:22})]}));}
      else {const m=/^([A-Z]+): (.*)$/.exec(l);if(!m||!TEN[m[1]])throw Error(l);const [t,mau]=TEN[m[1]];than.push(new P({...ind,children:[new T({text:t+': ',bold:true,color:mau}),new T(m[2])]}));}
    }}}
const gonNoi=s=>/^Phần đầu/.test(s)?'Tông môn, rồi [tên thành]':/^\[?[Tt]ên thành|^\[Tên/.test(s)?'[Tên thành]':/^Như/.test(s)?'Tông môn':'Tông môn'+(/chỗ (Tuyết Dao|Khuynh Thành)/.exec(s)?', chỗ '+/chỗ (Tuyết Dao|Khuynh Thành)/.exec(s)[1]:'');
const all=chuong.flatMap(c=>c.ev);
const dau=[
new P({heading:H.TITLE,children:[new T('Song Nguyệt: kịch bản trong game')]}),
p('Theo cốt truyện bản nháp 12 và danh sách sự kiện bản 2 · Bản 1 · 24/12/2026',{color:'666666',p:{spacing:{after:200}}}),
p('Đây là toàn bộ những gì hiện trên màn hình: lời kể, lời thoại, các nút chọn và hệ quả của từng nút. Các sự kiện xếp theo thứ tự người chơi gặp trong game.'),
h1('Sự kiện diễn ra ở đâu'),
p('Truyện chỉ dùng **hai nơi có thật trên bản đồ**. Những chỗ như điện chính, biệt viện, đường núi chỉ có trong lời kể, người chơi không phải tìm.'),
bang([34,62,60],[['Nơi trong game','Sự kiện','Cách mở'],
['Tông môn của bạn','Tất cả sự kiện, trừ các sự kiện ở dòng dưới','Sự kiện chính tự mở khi bạn vào tông môn. Đoạn tình cảm: bấm vào người ấy, chọn Trò chuyện'],
['Thành gần tông môn nhất, viết là [tên thành]','2.2, 2.3, phần sau của 6.1, 6.2, 6.3','Tự mở khi bạn đã qua cổng và vào trong thành']]),
cach(),
g('**Khuynh Thành** ban đầu ở tông của bà, tông gần bạn nhất. Từ sau 2.3 bà ở tạm trong tông môn của bạn, nên không phải đi xa để gặp.'),
g('**Mộ trưởng lão** và **Tuyết Dao** luôn ở trong tông môn của bạn. Riêng 2.2 và chương 6, truyện coi như họ đã cùng tới thành.'),
g('**Không sự kiện nào hết hạn.** Bạn bế quan bao lâu cũng được, truyện đứng chờ. Mỗi lần vào tông môn chỉ mở một sự kiện.'),
h2('Cách đọc'),
bang([44,112],[['Trên giấy','Trong game'],['Chữ nghiêng','Lời kể, không có giọng đọc'],['Tên màu, rồi tới câu nói','Lời thoại. Ba nhân vật chính đều có giọng tiếng Trung. Câu của bạn và nhân vật phụ không có giọng'],['Dòng đậm có vạch bên trái','Nút cho người chơi bấm. Phần thụt vào bên dưới là chuyện xảy ra sau khi bấm'],['Phần trong ngoặc vuông cạnh nút','Hệ quả mod ghi nhớ ngầm, người chơi không thấy'],['Đối thoại / Khung tranh','Khung hai người như bản beta / Tranh thủy mặc ở trên, lời kể và nút ở dưới']]),
h1('Bảng tra nhanh',true),
bang([44,42,92],[['Sự kiện','Nơi','Khi nào'],...all.map(e=>[e.ten,/^KE/.test(e.ten)?'Tông môn':gonNoi(e.noi),e.khi])]),
];
const cuoi=[
h1('Lời thường ngày',true),
p('Khi không còn sự kiện mới, bấm Trò chuyện sẽ ra một câu ngắn, đổi theo truyện đang tới đâu. Vài câu mẫu, phần còn lại tôi viết cùng từng chương:'),
bang([44,60,60],[['Lúc nào','Tuyết Dao','Khuynh Thành'],
['Mới quen','“Có việc thì nói. Không có thì đi luyện kiếm.”','“Lại là ngươi. Trà đâu?”'],
['Sau khi Tuyết Dao tỉnh','“Hôm nay gió lớn. Mặc thêm áo vào.”','“Ngồi xuống đi. Đứng thế ta mỏi cổ.”'],
['Sau chương 6','“Ta vừa từ thành về. Giếng vẫn còn nước.”','“Đêm qua ta ngủ được hai canh giờ. Ngươi không khen à?”'],
['Kết Song nguyệt','“Đưa tay đây. …Không có việc gì, chỉ là muốn nắm.”','“Nó pha trà vẫn sai. Ngươi phân xử đi.”']]),
h1('Hai chỗ tôi sửa so với danh sách sự kiện'),
so('**2.1 Lên đường** giờ chỉ mở sau TD4. Trước đây đủ 2 đoạn là tự mở, người chơi dễ mất TD3 và TD4 mà không biết.'),
so('**7.2 Quyết định** hỏi trước “Bắt đầu” hay “Để sau”. Trước đây có dị hỏa là tự mở, người chơi có thể lỡ TD9, KT9 và CH2.'),
h1('Cần bạn xem kỹ'),
g('**Giọng văn của hai người.** Tuyết Dao nói ngắn, hay giấu. Khuynh Thành hay trêu, lúc thật lòng thì câu bị đứt. Nghe chưa đúng người thì đánh dấu câu đó.'),
g('**Lời của bạn.** Tôi để người chơi khá chủ động và hơi lém. Nếu bạn muốn kiệm lời hơn thì báo tôi.'),
g('**Các đoạn tình cảm đậm nhất:** TD6, TD8, TD9, KT4, KT8, KT9.'),
g('**5.3, 5.4 và 6.2** là ba chỗ quyết định các kết. Xem các nút đã đủ khó chọn chưa.'),
p('Bạn có thể sửa thẳng trong file này. Tôi sẽ đọc bản bạn sửa rồi mới làm tiếp.'),
];
const hd=(size,before,after,color=MAU)=>({run:{font:F,size,bold:true,color},paragraph:{spacing:{before,after},keepNext:true}});
const num=(ref,f,t)=>({reference:ref,levels:[{level:0,format:f,text:t,alignment:A.LEFT,style:{paragraph:{indent:{left:500,hanging:320},spacing:{after:70}}}}]});
const doc=new Document({creator:'Song Nguyệt',title:'Song Nguyệt: kịch bản trong game',styles:{default:{document:{run:{font:F,size:24},paragraph:{spacing:{after:90,line:284}}},title:hd(44,0,60),heading1:hd(32,320,120),heading2:hd(26,300,100,'333333')}},
numbering:{config:[num('g',LevelFormat.BULLET,'•'),num('s',LevelFormat.DECIMAL,'%1.')]},
sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1100,bottom:1000,left:1020,right:1020}}},footers:{default:new Footer({children:[new P({alignment:A.CENTER,children:[new T({children:[PageNumber.CURRENT],size:20,color:'666666'})]})]})},children:[...dau,...than,...cuoi]}]});
Packer.toBuffer(doc).then(b=>fs.writeFileSync(process.argv[2],b));
