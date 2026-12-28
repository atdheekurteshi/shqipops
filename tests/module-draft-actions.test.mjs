// Actual ModuleView handlers with hook/router/service doubles; not mounted React/browser acceptance.
import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {transformSync} from 'esbuild';import {createModuleDraftVault,emptyModuleDraft} from '../.test-build/moduleDrafts.mjs';
const code=transformSync(readFileSync(process.env.SHQIPOPS_MODULE_SOURCE||new URL('../src/pages/ModuleView.tsx',import.meta.url),'utf8'),{loader:'tsx',format:'cjs',jsxFactory:'__element',jsxFragment:'__fragment'}).code;
const quizReceiptStub=()=>{};
const saved=()=>({...emptyModuleDraft(),githubUrl:'https://github.com/fixture/repo',explanation:'Recovered work',question:'Recovered question'});
function fixture(){const vault=createModuleDraftVault(['mod-1']);vault.scope('owner:student');const seed=vault.open('mod-1');seed.activate();seed.write(saved());seed.release();let cursor=0,tree,closed=false,late=0;const calls=[];let quizEvents,learningEvents,quizCancels=0;const slots=[],effects=[];const element=(type,props,...children)=>({type,props:{...props,children:children.flat(Infinity)}});const React={useState(initial){const i=cursor++;if(!(i in slots))slots[i]=typeof initial==='function'?initial():initial;return[slots[i],v=>{if(closed)late++;slots[i]=typeof v==='function'?v(slots[i]):v;}];},useRef(initial){const i=cursor++;if(!(i in slots))slots[i]={current:initial};return slots[i];},useMemo(fn,deps){const i=cursor++;if(!(i in slots)||deps.some((v,n)=>v!==slots[i].deps[n]))slots[i]={deps,value:fn()};return slots[i].value;},useLayoutEffect(fn){fn();},useEffect(fn,deps){const i=cursor++;if(!(i in slots)||deps.some((v,n)=>v!==slots[i].deps?.[n])){const old=slots[i];slots[i]={deps,cleanup:old?.cleanup};effects.push(()=>{old?.cleanup?.();slots[i].cleanup=fn();});}}};const nav=()=>{};const exports={},module={exports};const fakeWindow={addEventListener(){},removeEventListener(){}};
new Function('require','module','exports','__element','__fragment','window',code)(n=>{if(n==='react')return React;if(n==='react-router-dom')return{useParams:()=>({id:'mod-1'}),useNavigate:()=>nav,Link:'Link'};if(n.endsWith('/constants'))return{CURRICULUM:[{id:'mod-1',title:{en:'Fixture',sq:'Fixture'},description:{en:'Fixture',sq:'Fixture'},lessons:{en:[],sq:[]}}]};if(n.endsWith('/data/lessons'))return{LESSONS:{}};if(n==='lucide-react')return new Proxy({},{get:(_,p)=>String(p)});if(n==='react-markdown'||n==='canvas-confetti'||n.endsWith('/Terminal')||n.endsWith('/LessonPanel'))return()=>{};if(n.endsWith('/LanguageContext'))return{useLanguage:()=>({lang:'en',t:x=>x})};if(n.endsWith('/ModuleDraftContext'))return{useModuleDraftVault:()=>vault};if(n.endsWith('/moduleDrafts'))return{emptyModuleDraft,hasModuleDraft:d=>!!(d.githubUrl||d.explanation||d.terminalOutput||d.question)};if(n.endsWith('/api'))return{apiFetch:()=>assert.fail('no network')};if(n.endsWith('/learningLifecycle'))return{createLearningController:(_id,_fetch,c)=>(learningEvents=c,{reload(){calls.push(['learning.load']);c.ready(true);c.snapshot({completed:false,submission:null});},cancel(){},progress(value){calls.push(['learning.progress',value]);},submit(body){calls.push(['learning.submit',body]);}})};if(n.endsWith('/chatLifecycle'))return{createChatLifecycle:(_id,_fetch,c)=>({load(){calls.push(['chat.load']);c.ready(true);c.snapshot({sessions:[],sessionId:'',messages:[]});},cancel(){},create(title){calls.push(['chat.create',title]);},send(q){calls.push(['chat.send',q]);},select(id){calls.push(['chat.select',id]);},remove(id){calls.push(['chat.remove',id]);},pending:()=>false})};if(n.endsWith('/moduleAi'))return{createModuleAiSlot:(_fetch,_ctx,_decode,events)=>{if(_decode===quizReceiptStub)quizEvents=events;return{cancel(){if(_decode===quizReceiptStub)quizCancels++;},run(url,body){calls.push(['ai.run',url,body]);if(_decode===quizReceiptStub)events.error(null);}}},quizReceipt:quizReceiptStub,reviewReceipt:()=>{}};assert.fail(n);},module,exports,element,'fragment',fakeWindow);
const nodes=n=>!n||typeof n!=='object'?[]:[n,...(n.props?.children??[]).flatMap(nodes)],text=n=>typeof n==='string'||typeof n==='number'?String(n):(n?.props?.children??[]).map(text).join('');const component=module.exports.default().type;const h={get quizCancels(){return quizCancels;},find(fn){return nodes(tree).find(fn)?.props;},savedSubmission(value){learningEvents.snapshot({completed:false,submission:value});this.render();},savedProgress(completed){learningEvents.snapshot({completed,submission:null});this.render();},learningBusy(kind){learningEvents.busy(kind);},vault,calls,quizError(){quizEvents.error('Quiz could not be loaded.');quizEvents.busy(false);this.render();},quiz(){quizEvents.result(Array.from({length:3},(_,i)=>({question:'Q'+i,options:['A'+i,'B'+i,'C'+i,'D'+i],correctAnswer:0,explanation:'Fixture'})));this.render();},allText:()=>text(tree),named(label){return nodes(tree).find(n=>n.type==='button'&&n.props['aria-label']===label)?.props;},showHistory(){nodes(tree).find(n=>n.type==='button'&&n.props.title==='module.chat_history').props.onClick();this.render();},form(){return nodes(tree).find(n=>n.type==='form'&&n.props['aria-label']==='Lab submission').props;},render(attach){cursor=0;tree=component();attach?.(this);effects.splice(0).forEach(fn=>fn());},button(label){const n=nodes(tree).find(n=>n.type==='button'&&text(n).trim()===label);assert.ok(n,label);return n.props;},field(label){const n=nodes(tree).find(n=>(n.type==='input'||n.type==='textarea')&&(n.props?.['aria-label']===label||n.props?.id===({'Explain your work':'lab-explanation','GitHub Repo URL':'lab-github-url'}[label])));assert.ok(n,label);return n.props;},terminal(){return nodes(tree).find(n=>typeof n.props?.onOutput==='function')?.props;},get late(){return late;},close(){closed=true;slots.forEach(s=>s?.cleanup?.());}};h.render();h.render();return h;}
test('queued recovery controls cannot restore/discard newer work after candidate was consumed',()=>{for(const action of ['restore','discard']){const h=fixture(),restore=h.button('Restore module draft').onClick,discard=h.button('Discard previous module draft').onClick;restore();h.render();h.field('Explain your work').onChange({target:{value:'New reviewed work'}});h.render();const lease=h.vault.open('mod-1'),before=lease.read();assert.equal(before.explanation,'New reviewed work');(action==='restore'?restore:discard)();h.render();assert.equal(h.field('Explain your work').value,'New reviewed work');assert.deepEqual(lease.read(),before);h.close();}const fresh=fixture();fresh.button('Discard previous module draft').onClick();fresh.render();assert.equal(fresh.field('Explain your work').value,'');assert.equal(fresh.vault.open('mod-1').read(),null);fresh.close();});
test('queued recovery cannot publish candidate after account reset or a newer active visit',()=>{for(const next of ['scope','visit']){const h=fixture(),restore=h.button('Restore module draft').onClick,discard=h.button('Discard previous module draft').onClick;if(next==='scope')h.vault.scope('other:student');const newer=h.vault.open('mod-1');newer.activate();newer.write({...saved(),explanation:'Other visit'});const before=newer.read();restore();discard();h.render();assert.equal(h.field('Explain your work').value,'');assert.deepEqual(newer.read(),before);h.close();}});
test('exited recovery controls cannot update state or erase saved candidate',()=>{const h=fixture(),restore=h.button('Restore module draft').onClick,discard=h.button('Discard previous module draft').onClick;h.close();restore();discard();assert.equal(h.late,0);assert.deepEqual(h.vault.open('mod-1').read(),saved());});

test('exited module fields and terminal callbacks cannot update old view',()=>{const h=fixture();h.button('Restore module draft').onClick();h.render();const callbacks=[()=>h.field('Explain your work').onChange({target:{value:'Late'}}),()=>h.field('GitHub Repo URL').onChange({target:{value:'https://github.com/late/repo'}}),()=>h.field('Question for AI mentor').onChange({target:{value:'Late question'}}),()=>h.terminal().onCommand('late command'),()=>h.terminal().onOutput('late output')];h.close();for(const action of callbacks)action();assert.equal(h.late,0);assert.equal(h.vault.open('mod-1').read().explanation,'Recovered work');});
test('old module draft fields and terminal reject changed account or newer visit',()=>{for(const transition of ['scope','visit']){const h=fixture();h.button('Restore module draft').onClick();h.render();const field=h.field('Explain your work').onChange,output=h.terminal().onOutput;if(transition==='scope')h.vault.scope('other:student');const newer=h.vault.open('mod-1');newer.activate();newer.write({...saved(),explanation:'New active visit'});field({target:{value:'Old event'}});output('Old output');h.render();assert.equal(h.field('Explain your work').value,'Recovered work');assert.equal(newer.read().explanation,'New active visit');h.close();}});
test('recovery-pending disabled fields and terminal cannot replace candidate; fresh restored edits work',()=>{const h=fixture(),before=h.vault.open('mod-1').read();h.field('Explain your work').onChange({target:{value:'Disabled edit'}});h.field('Question for AI mentor').onChange({target:{value:'Disabled question'}});h.terminal().onOutput('Before recovery');h.render();assert.equal(h.field('Explain your work').value,'');assert.deepEqual(h.vault.open('mod-1').read(),before);h.button('Restore module draft').onClick();h.render();h.field('Explain your work').onChange({target:{value:'Fresh restored edit'}});h.terminal().onOutput('Current output');h.render();const current=h.vault.open('mod-1').read();assert.equal(current.explanation,'Fresh restored edit');assert.match(current.terminalOutput,/Current output/);h.close();});


test('retained module request actions cannot dispatch after scope/visit revocation or exit',async()=>{
 for(const transition of ['scope','visit','exit']){const h=fixture();h.button('Restore module draft').onClick();h.render();h.showHistory();const actions=[h.button('Reload saved chat').onClick,h.button('Take AI Practice Quiz').onClick,h.button('Run AI Pre-Review Audit').onClick,h.button('module.mark_complete').onClick,h.button('module.new_chat').onClick,()=>h.form().onSubmit({preventDefault(){}})];
 if(transition==='scope')h.vault.scope('other:student');else if(transition==='visit')h.vault.open('mod-1').activate();else h.close();const count=h.calls.length,late=h.late;for(const action of actions)await action();assert.equal(h.calls.length,count,transition);assert.equal(h.late,late,transition);if(transition!=='exit')h.close();
 }
});
test('recovery candidate blocks progress/quiz and current restored request actions stay usable',async()=>{
 const h=fixture(),count=h.calls.length;h.button('module.mark_complete').onClick();h.button('Take AI Practice Quiz').onClick();assert.equal(h.calls.length,count);h.button('Restore module draft').onClick();h.render();h.button('module.mark_complete').onClick();h.button('Run AI Pre-Review Audit').onClick();h.button('Take AI Practice Quiz').onClick();await h.form().onSubmit({preventDefault(){}});assert.deepEqual(h.calls.slice(count).map(x=>x[0]),['learning.progress','ai.run','ai.run','learning.submit']);h.close();
});
test('older submit and pre-review actions reject changed form text; fresh actions use current draft',async()=>{
 const h=fixture();h.button('Restore module draft').onClick();h.render();const submit=h.form().onSubmit,audit=h.button('Run AI Pre-Review Audit').onClick;h.field('Explain your work').onChange({target:{value:'New reviewed payload'}});h.render();const count=h.calls.length;await submit({preventDefault(){}});audit();assert.equal(h.calls.length,count);await h.form().onSubmit({preventDefault(){}});h.button('Run AI Pre-Review Audit').onClick();assert.equal(h.calls.at(-2)[1].explanation,'New reviewed payload');assert.equal(h.calls.at(-1)[2].explanation,'New reviewed payload');h.close();
});

function readyQuiz(){const h=fixture();h.button('Restore module draft').onClick();h.render();h.button('Take AI Practice Quiz').onClick();h.render();h.quiz();return h;}
test('quiz submitted answers reject retained option and submit controls',()=>{const h=readyQuiz(),oldAnswer=h.button('B0').onClick;for(let i=0;i<3;i++){h.button('A'+i).onClick();h.render();}h.button('Submit Quiz').onClick();h.render();assert.match(h.allText(),/Your Score: 3 \/ 3/);oldAnswer();h.render();assert.match(h.allText(),/Your Score: 3 \/ 3/);h.close();});
test('old quiz close and answer cannot affect a reopened quiz',()=>{const h=readyQuiz(),oldClose=h.named('Close quiz and cancel pending request').onClick,oldAnswer=h.button('B0').onClick;oldClose();h.render();h.button('Take AI Practice Quiz').onClick();h.render();h.button('A0').onClick();h.render();const before=h.allText();oldClose();oldAnswer();h.render();assert.ok(h.named('Close quiz and cancel pending request'));assert.equal(h.button('A0')['aria-pressed'],true);assert.equal(h.allText(),before);h.close();});
test('quiz answer and submit reject revoked account/visit and exited view',()=>{for(const transition of ['scope','visit','exit']){const h=readyQuiz();for(let i=0;i<3;i++){h.button('A'+i).onClick();h.render();}const answer=h.button('B0').onClick,submit=h.button('Submit Quiz').onClick;if(transition==='scope')h.vault.scope('other:student');else if(transition==='visit')h.vault.open('mod-1').activate();else h.close();const late=h.late;answer();submit();assert.equal(h.late,late);if(transition!=='exit'){h.render();assert.equal(h.button('A0')['aria-pressed'],true);assert.ok(h.button('Submit Quiz'));h.close();}}});

test('rejected submission has explicit revision entry without discarding saved feedback until user chooses it',()=>{const h=fixture();h.button('Discard previous module draft').onClick();h.render();h.savedSubmission({id:1,module_id:'mod-1',status:'rejected',admin_feedback:'Revise evidence',created_at:'2026-11-19'});assert.match(h.allText(),/Revise evidence/);h.button('Start a revised submission').onClick();h.render();assert.ok(h.form());assert.match(h.allText(),/Previous submission remains saved/);assert.equal(h.calls.some(c=>c[0]==='learning.submit'),false);h.close();});
test('retained revision action cannot hide a newer approved submission or update an exited visit',()=>{for(const change of ['approved','exit']){const h=fixture();h.button('Discard previous module draft').onClick();h.render();h.savedSubmission({id:1,module_id:'mod-1',status:'rejected',created_at:'2026-11-19'});const old=h.button('Start a revised submission').onClick;if(change==='approved')h.savedSubmission({id:2,module_id:'mod-1',status:'approved',admin_feedback:'Current approval',created_at:'2026-11-19'});else h.close();old();h.render();if(change==='approved')assert.match(h.allText(),/Current approval/);assert.equal(h.late,0);if(change!=='exit')h.close();}});


test('retained module input events cannot overwrite newer form/question drafts; fresh edits persist to active vault',()=>{
 const h=fixture();h.button('Restore module draft').onClick();h.render();const labels=['GitHub Repo URL','Explain your work','Question for AI mentor'],old=labels.map(l=>h.field(l).onChange);const values=['https://github.com/fixture/new','Current explanation','Current question'];for(let i=0;i<labels.length;i++){h.field(labels[i]).onChange({target:{value:values[i]}});h.render();}const saved=h.vault.open('mod-1').read();old.forEach(fn=>fn({target:{value:'Queued old input'}}));h.render();for(let i=0;i<labels.length;i++)assert.equal(h.field(labels[i]).value,values[i]);assert.deepEqual(h.vault.open('mod-1').read(),saved);h.field('Explain your work').onChange({target:{value:'Fresh final explanation'}});h.render();assert.equal(h.vault.open('mod-1').read().explanation,'Fresh final explanation');h.close();
});
test('same rendered input action is consumed once without blocking different module fields before rerender',()=>{
 const h=fixture();h.button('Restore module draft').onClick();h.render();const github=h.field('GitHub Repo URL').onChange,explain=h.field('Explain your work').onChange,question=h.field('Question for AI mentor').onChange;github({target:{value:'https://github.com/fixture/once'}});explain({target:{value:'Once explanation'}});question({target:{value:'Once question'}});explain({target:{value:'Replayed explanation'}});h.render();assert.equal(h.field('Explain your work').value,'Once explanation');assert.equal(h.field('GitHub Repo URL').value,'https://github.com/fixture/once');assert.equal(h.field('Question for AI mentor').value,'Once question');h.close();
});

test('native quiz dialog opens modally and Escape cancels the quiz before returning focus to its opener',()=>{
 const h=fixture();
 h.button('Restore module draft').onClick();
 h.render();
 let opened=0,closed=0,focused=0,prevented=0;
 const opener=h.button('Take AI Practice Quiz');
 assert.ok(opener.ref,'quiz opening control owns return focus');
 opener.ref.current={isConnected:true,disabled:false,focus(){focused++;}};
 opener.onClick();
 h.render(view=>{
  const props=view.find(node=>node.type==='dialog');
  assert.ok(props,'native dialog is required to contain keyboard focus');
  props.ref.current={open:false,showModal(){this.open=true;opened++;},close(){this.open=false;closed++;}};
 });
 const modal=h.find(node=>node.type==='dialog');
 assert.equal(modal['aria-labelledby'],'module-quiz-title');
 assert.equal(opened,1);
 const before=h.quizCancels;
 modal.onCancel({preventDefault(){prevented++;}});
 h.render();
 assert.equal(prevented,1);
 assert.equal(closed,1);
 assert.equal(focused,1);
 assert.equal(h.quizCancels,before+1);
 assert.equal(h.find(node=>node.type==='dialog'),undefined);
 assert.equal(h.field('Explain your work').value,'Recovered work');
 h.close();
});

const quizRequests=h=>h.calls.filter(([kind,url])=>kind==='ai.run'&&url==='/api/ai/quiz').length;
test('quiz request ownership blocks an opener from an earlier dialog visit',()=>{
 const h=fixture();h.button('Restore module draft').onClick();h.render();
 const firstOpen=h.button('Take AI Practice Quiz').onClick;
 firstOpen();h.render();assert.equal(quizRequests(h),1);
 h.named('Close quiz and cancel pending request').onClick();h.render();
 firstOpen();h.render();
 assert.equal(quizRequests(h),1);
 assert.equal(h.find(node=>node.type==='dialog'),undefined);
 h.button('Take AI Practice Quiz').onClick();h.render();
 assert.equal(quizRequests(h),2);assert.ok(h.find(node=>node.type==='dialog'));
 h.close();
});

test('quiz request ownership permits only the active error view to retry',()=>{
 const h=fixture();h.button('Restore module draft').onClick();h.render();
 h.button('Take AI Practice Quiz').onClick();h.render();h.quizError();
 const oldRetry=h.button('Retry quiz').onClick;
 h.named('Close quiz and cancel pending request').onClick();h.render();
 oldRetry();h.render();
 assert.equal(quizRequests(h),1);
 assert.equal(h.find(node=>node.type==='dialog'),undefined);
 h.button('Take AI Practice Quiz').onClick();h.render();h.quizError();
 oldRetry();assert.equal(quizRequests(h),2);
 const currentRetry=h.button('Retry quiz').onClick;
 currentRetry();currentRetry();
 assert.equal(quizRequests(h),3);
 h.quiz();
 assert.equal(h.button('Submit Quiz').disabled,true);
 assert.match(h.allText(),/Q0/);
 h.close();
});

const progressWrites=h=>h.calls.filter(([kind])=>kind==='learning.progress');

test('module progress uses the current visible action after saved status changes',()=>{
 const h=fixture();
 h.button('Restore module draft').onClick();h.render();
 const oldMark=h.button('module.mark_complete').onClick;
 h.savedProgress(true);
 oldMark();
 assert.deepEqual(progressWrites(h),[]);
 const unmark=h.button('module.completed').onClick;
 unmark();unmark();
 assert.deepEqual(progressWrites(h),[['learning.progress',false]]);
 h.savedProgress(false);
 h.button('module.mark_complete').onClick();
 assert.deepEqual(progressWrites(h),[['learning.progress',false],['learning.progress',true]]);
 h.close();
});

test('module progress rejects a queued click once learning reload starts and while the control is disabled',()=>{
 const h=fixture();
 h.button('Restore module draft').onClick();h.render();
 const queued=h.button('module.mark_complete').onClick;
 h.learningBusy('load');
 queued();
 assert.deepEqual(progressWrites(h),[]);
 h.render();
 const duringLoad=h.button('module.mark_complete');
 assert.equal(duringLoad.disabled,true);
 duringLoad.onClick();
 assert.deepEqual(progressWrites(h),[]);
 h.learningBusy(null);h.savedProgress(false);
 h.button('module.mark_complete').onClick();
 assert.deepEqual(progressWrites(h),[['learning.progress',true]]);
 h.close();
});
