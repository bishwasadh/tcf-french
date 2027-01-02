"""The sign-in form: it has names, one password box that can be shown, Enter sends it, a second tap does not send it twice, and every answer stays beside the button. No account is touched: the answers are made up. python3 signin.py"""
import functools,http.server,json,sys,threading
from common import ROOT,S,sync_playwright
bad=[]
def ok(n,c,x=''): print('ok  ' if c else 'FAIL',n,'' if c else x); c or bad.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
v=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=ROOT)); v.daemon_threads=True; threading.Thread(target=v.serve_forever,daemon=True).start()
FAKE="""let cb;window.__in=[];export const indexedDBLocalPersistence=1,browserLocalPersistence=1,initializeApp=()=>({}),getAuth=()=>({}),setPersistence=async()=>{},getFirestore=()=>({}),doc=()=>({}),getDoc=async()=>({exists:()=>false}),setDoc=async()=>{},signOut=async()=>cb(null);
export const onAuthStateChanged=(a,f)=>{cb=f;setTimeout(()=>f(null),20)};const no=c=>{throw Object.assign(new Error(c),{code:c})};
export const signInWithEmailAndPassword=async(a,e,p)=>{__in.push([e,p]);await new Promise(r=>setTimeout(r,300));p==='secret-1'?cb({email:e,uid:'u'}):no(p==='toomany'?'auth/too-many-requests':'auth/invalid-credential')};
export const createUserWithEmailAndPassword=async()=>no('auth/email-already-in-use'),sendPasswordResetEmail=async()=>{};"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome'); c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block'); p=c.new_page(); errs=[]; p.on('pageerror',lambda e:errs.append(str(e)))
    c.route('**/vendor/firebase.js*',lambda r:r.fulfill(body=FAKE,content_type='text/javascript')); p.add_init_script("localStorage['tcf-french-hello']='1'"); p.goto(f'http://localhost:{v.server_port}/#/settings'); p.wait_for_selector('#em',state='visible'); say=lambda:p.inner_text('#signsay') if p.is_visible('#signsay') else ''
    ok('the boxes have names',p.get_by_label('Email').count()==1 and p.get_by_label('Password').count()>=1); ok('a phone does not zoom in',p.evaluate("[...document.querySelectorAll('#sign input')].every(i=>parseFloat(getComputedStyle(i).fontSize)>=16)"))
    p.tap('#in'); ok('empty: it says what is missing and goes there','6 characters' in say() and p.evaluate("document.activeElement.id")=='em',say())
    p.fill('#em','me@example.com'); p.fill('#pw','wrong-1'); p.press('#pw','Enter'); p.evaluate("document.querySelector('#in').click()"); p.wait_for_timeout(600); ok('Enter sends it, once',p.evaluate('__in.length')==1,p.evaluate('__in')); ok('a wrong password: said beside the button, nothing is lost','Wrong email or password' in say() and p.input_value('#pw')=='wrong-1',say()); p.screenshot(path=S+'signin.png')
    p.tap('#see'); ok('the password can be seen',p.get_attribute('#pw','type')=='text' and p.inner_text('#see')=='Hide password'); p.tap('#see')
    p.fill('#pw','toomany'); p.tap('#in'); p.wait_for_timeout(600); ok('too many tries','Wait a few minutes' in say(),say()); p.tap('#up'); p.wait_for_timeout(200); ok('an account that is there already','already has an account' in say(),say()); p.tap('#forgot'); p.wait_for_timeout(200); ok('forgot: an email is sent','on its way' in say(),say())
    p.fill('#pw','secret-1'); p.tap('#in'); p.wait_for_selector('#out'); ok('signed in',True); ok('no page errors',not errs,errs); c.close()
    c=b.new_context(viewport={'width':390,'height':844},service_workers='block'); p=c.new_page(); N=[]
    def first_fails(r): N.append(r.request.url); (r.abort() if len(N)==1 else r.fulfill(body=FAKE,content_type='text/javascript'))
    c.route('**/vendor/firebase.js*',first_fails); p.add_init_script("localStorage['tcf-french-hello']='1';const T=setTimeout;window.setTimeout=(f,t,...a)=>T(f,t>=9000&&t<=11000?900:t,...a)"); p.goto(f'http://localhost:{v.server_port}/#/settings'); p.wait_for_timeout(3000)
    ok('the part for the account did not arrive: it is asked for again, under another address',len(N)==2 and 'again=1' in N[1] and 'Signed out' in p.text_content('#syncline'),(N,p.text_content('#syncline'))); b.close()
print('PASS' if not bad else 'PROBLEMS: '+', '.join(bad)); sys.exit(bool(bad))
