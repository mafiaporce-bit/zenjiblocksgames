"""Run standalone checks against the real learning activity components."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os, base64

base=Path(__file__).resolve().parents[2]
project=base/'zenji' if (base/'zenji'/'activities.js').exists() else base
os.chdir(project)
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
page=b.new_page(has_touch=True)
runtime_errors=[]
page.on('pageerror', lambda exc:runtime_errors.append(str(exc)))
asset=base64.b64encode(Path("assets/desert.webp").read_bytes()).decode()
fonts=sorted(Path('assets').glob("*.ttf"))
font='@font-face{font-family:Screen;font-weight:200 1000;src:url(data:font/ttf;base64,'+base64.b64encode(fonts[0].read_bytes()).decode()+')}' if fonts else ''
page.set_content('<style>'+font+'html,body,main{height:100%;width:100%;margin:0;position:relative;font-family:Screen, sans-serif} body{background:url(data:image/webp;base64,'+asset+') center / cover}</style><main></main>')
page.add_style_tag(path='activities.css')
page.add_script_tag(path="blocks.js")
page.add_script_tag(path='activities.js')
page.evaluate("document.body.insertAdjacentHTML('afterbegin',Blocks.defs())")
page.evaluate("""()=>window.openAct=(mode,n)=>Activities.mount(document.querySelector('main'),mode,{n,select(){},say(){},sfx(){},settings:{},character:Blocks.character})""")
def start(w,h,mode,n=37):
    page.set_viewport_size(dict(width=w,height=h))
    page.evaluate("openAct('%s',%s)"%(mode,n))
def tap(key):
    page.locator('[data-za='+key+']').first.tap(timeout=10000)

page.set_viewport_size(dict(width=921,height=471))
matrix=page.evaluate(Path(__file__).with_name("matrix.js").read_text())
if matrix['failures']:
    raise AssertionError(matrix['failures'])
print('Completed 600 rounds',matrix['checks'],flush=True)

modes=['find','order','build','count','trace','math']
errors=[]
for w,h in [(360,510),(320,451),(370,621),(568,186),(641,207),(720,219),(756,326),(935,470),(1080,541),(1467,640),(1234,811)]:
  page.set_viewport_size(dict(width=w,height=h))
  errs=page.evaluate("""modes=>{
    const errors=[];
    for(const m of modes)for(const n of [1,37,100]){
      openAct(m,n);
      for (const b of document.querySelectorAll('.za button:not([hidden]),.za svg.friend,.za .za-model,.za .za-board,.za .za-hint,.za .za-sum,.za h2')){
        const r=b.getBoundingClientRect();
        if(r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1||r.width<5||r.height<5) errors.push([m,n,b.className?.baseVal||b.className,'too big/small',Math.round(r.width),Math.round(r.height),Math.round(r.bottom)]);
        if (b.tagName==='BUTTON' && !b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))) errors.push([m,n,b.className,'overlap']);
      }
    }
    return errors;
  }""",modes)
  if errs: errors.append((w,h,errs))

if errors:
    raise AssertionError(errors)
print('Layout passed at 11 stage sizes',flush=True)

page.set_default_timeout(10000)
def complete():
  return page.locator('.za').get_attribute('data-complete')=='true'
def assert_win(m):
  if not complete(): raise AssertionError(m)
  tap("again")
  if complete(): raise AssertionError(m)
  tap("next")
  print('pass',m,flush=True)
start(820,365,'find')
page.locator('[data-za=friend][data-value="37"]').tap()
assert_win('tap find')
start(820,365,'build',12)
tap('ten');tap('one');tap('undo');tap('one');tap('one')
assert_win('tap build')
start(820,365,'count',11)
for i in range(10):
  page.locator('[data-za=tile]:not([data-counted])').first.tap()
tap('group');tap('tile')
assert_win('tap count')
start(820,365,'order')
for i in [37,38,39,40]:
  page.locator('[data-za=sort][data-value="%s"]'%i).tap()
assert_win('tap order')
start(820,365,'order')
for i in [38,37,39,40]:
  page.locator('[data-za=sort][data-value="%s"]'%i).drag_to(page.locator('[data-slot="%s"]'%i))
assert_win('drag order')
start(820,365,'math')
for op in ['plus','minus']:
  tap(op)
  answer=page.locator('.za-stage').get_attribute('data-answer')
  page.locator('[data-za=answer][data-value="%s"]'%answer).tap()
  assert_win(op)
session=page.context.new_cdp_session(page)
start(820,365,'trace')
for path in page.locator('.za-ink').all():
  pts=path.evaluate("""p=>{const c=p.getScreenCTM(), arr=[];for(let i=0;i<p.getTotalLength();i+=14){const {x,y}=p.getPointAtLength(i).matrixTransform(c);arr.push({x,y});}return arr;}""")
  for i,pt in enumerate(pts):
    session.send("Input.dispatchTouchEvent",dict(type='touchMove' if i else 'touchStart',touchPoints=[pt]))
  session.send("Input.dispatchTouchEvent",dict(type='touchEnd',touchPoints=[]))
assert_win('touch trace')

b.close()
p.stop()
if runtime_errors:
    raise AssertionError(runtime_errors[:3])
