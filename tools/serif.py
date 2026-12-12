from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib.instancer import instantiateVariableFont
import re,pathlib
p=pathlib.Path
chars=''.join(sorted(set(re.findall('[\u3000-\u9fff]', ''.join(x.read_text(encoding="utf-8-sig") for x in p('src').glob('*.ts*'))))))
f=TTFont('C:/Windows/Fonts/NotoSerifSC-VF.ttf')
sub=subset.Subsetter()
sub.populate(text=chars)
sub.subset(f)
f=instantiateVariableFont(f,{'wght':600})
f.flavor='woff2'
f.save('public/serif.woff2')
print(len(chars))
