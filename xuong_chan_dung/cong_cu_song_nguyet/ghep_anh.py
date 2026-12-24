import sys
from PIL import Image
o,cot,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); a=[Image.open(x).convert('RGB') for x in sys.argv[4:]]; h=round(a[0].height*w/a[0].width)
m=Image.new('RGB',(cot*w,-(-len(a)//cot)*h))
for i,x in enumerate(a): m.paste(x.resize((w,h)),(i%cot*w,i//cot*h))
m.save(o)
