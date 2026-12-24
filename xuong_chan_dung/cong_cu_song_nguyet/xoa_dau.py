# vá dấu Gemini: lấy vân giấy bên cạnh, bù độ sáng theo viền, trộn mềm
import sys; from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageStat
im=Image.open(sys.argv[1]).convert('RGB'); cx,cy=2447,1487; R=100
o=(cx-R,cy-R,cx+R,cy+R); goc=im.crop(o); va=im.crop((o[0]-190,o[1],o[2]-190,o[3]))
m=Image.new('L',(2*R,2*R),0); ImageDraw.Draw(m).ellipse((R-62,R-62,R+62,R+62),fill=255); vien=ImageChops.invert(m)
a=ImageStat.Stat(goc,vien).mean; b=ImageStat.Stat(va,vien).mean
va=Image.merge('RGB',[c.point(lambda v,d=x-y:max(0,min(255,round(v+d)))) for c,x,y in zip(va.split(),a,b)])
im.paste(va,o[:2],m.filter(ImageFilter.GaussianBlur(9))); im.save(sys.argv[2]); im.crop((1960,1100,2560,1600)).save(sys.argv[3])
im.resize((1120,700),Image.LANCZOS).save(sys.argv[4],quality=82,method=6); print([round(x-y,1) for x,y in zip(a,b)])
