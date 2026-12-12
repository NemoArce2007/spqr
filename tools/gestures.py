from playwright.sync_api import sync_playwright
from pathlib import Path
import hashlib,sys
base=sys.argv[1] if len(sys.argv)>1 else next(Path('outputs').glob('*.html')).resolve().as_uri()
Path('work').mkdir(exist_ok=True)
with sync_playwright() as w:
 browser=w.chromium.launch(args=['--enable-unsafe-swiftshader','--enable-webgl'])
 p=browser.new_page(viewport={'width':1160,'height':740})
 errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 p.on('console',lambda m:errors.append(m.text[:500]) if m.type=='error' else None)
 p.goto(base)
 p.locator('.capital').wait_for(state='visible')
 def click(name):p.get_by_role('button',name=name,exact=True).first.click()
 def drag(button):
  x,y=p.evaluate('''()=>[[505,423],[702,429],[459,471],[532,337],[610,393]].find(([x,y])=>document.elementFromPoint(x,y)?.tagName==='CANVAS')''')
  p.mouse.move(x,y);p.mouse.down(button=button);p.mouse.move(x+102,y+54,steps=8);p.mouse.up(button=button)
 def settle():
  p.wait_for_timeout(1120)
  p.locator('.loading').wait_for(state='hidden')
 def xy():return p.locator('.capital').bounding_box()['x']
 def rose():return p.locator('#rose').get_attribute('style')
 def fingerprint():
  settle()
  return hashlib.md5(p.screenshot(clip={'x':285,'y':153,'width':384,'height':400})).hexdigest()
 a=xy();drag('left');settle();assert abs(xy()-a)>25
 start=rose();drag('right');settle();assert rose()!=start
 before=fingerprint();p.mouse.wheel(0,-500);assert before!=fingerprint()
 click('复位视角');settle();click('罗马');p.locator('.citytitle').wait_for(state='visible')
 before=fingerprint();drag('right');assert before!=fingerprint()
 click('切换俯视与斜视');assert before!=fingerprint()
 click('查看奥古斯都像');p.locator('.sculpture').wait_for(state='visible')
 before=fingerprint();drag('left');assert before!=fingerprint()
 click('返回地图')
 settle()
 click('帝国全图');settle()
 assert not errors,errors
 print('Pan, orbit, zoom, tilt, sculpture rotation and animated navigation verified',flush=True)
 browser.close()
