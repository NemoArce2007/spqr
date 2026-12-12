"""Verify area routes, local guides, feature selection and return in a built atlas or via Vite."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
base=sys.argv[1] if len(sys.argv)>1 else next(Path('outputs').glob('*.html')).resolve().as_uri()
Path('work').mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--enable-unsafe-swiftshader','--enable-webgl'])
 p=b.new_page(viewport={'width':1366,'height':828},reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda m: errors.append(m.text[:440]) if m.type=='error' else None)
 p.set_default_timeout(22000)
 def click(s):p.get_by_role('button',name=s,exact=True).first.click()
 def show(name):
  p.locator('.loading').wait_for(state='hidden')
  p.evaluate('document.fonts.ready')
  p.wait_for_timeout(280)
  p.screenshot(path='work/'+name+'.jpg',quality=93)
  print(name,p.url.split('#')[-1],p.locator('.site:visible').all_inner_texts(),flush=True)
 p.goto(base+'#/district/athens',timeout=60000)
 for id,cn,total,demos in [
  ('athens','雅典卫城',7,['erechtheion','propylaia','roma-augustus','athena-nike','agrippa-athens','chalkotheke','parthenon']),
  ('pompeii','庞贝竞技场区',3,['amphitheatre','palaestra','nocera']),
  ('theatres','庞贝剧场区',6,['teatro-grande','quadriporticus','odeon','triangular','doric','samnite'])]:
  if id=='pompeii':
   click('各地名胜')
   p.locator('[data-city=pompeii]').click()
  if id=='theatres':click('庞贝剧场区')
  p.locator('.citytitle').filter(has_text=cn).wait_for()
  show(id)
  assert p.locator('.pins .site').count()==total
  for j,demo in enumerate(demos):
   click(cn+'导览')
   if j==0:show(id+'-guide')
   p.locator('.zones button').nth(j+1 if id!='athens' else (j+1)%7+1).click()
   p.locator('.details').wait_for()
   assert p.url.endswith('/'+demo),p.url
   show(demo)
   click('关闭详情')
   p.locator('.details').wait_for(state='hidden')
  p.locator('.pins .site:visible').first.click()
  p.locator('.details').wait_for()
  click('关闭详情')
  p.locator('.details').wait_for(state='hidden')
 p.set_viewport_size({'width':390,'height':844})
 show('mobile-theatres')
 click('庞贝竞技场区')
 show('mobile-pompeii')
 click('各地名胜')
 p.locator('[data-city=athens]').click()
 show('mobile-athens')
 click('雅典卫城导览')
 p.locator('.zones button').nth(1).click()
 show('mobile-parthenon')
 click('单独查看模型')
 click('返回城市位置')
 click('漫游雅典卫城')
 click('城市位置')
 click('关闭详情')
 p.locator('.capital').wait_for()
 print('errors',errors,flush=True)
 assert not errors
 b.close()
