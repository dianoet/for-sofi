(() => {
'use strict';
const $ = id => document.getElementById(id);
const stage = $('stage'), letter = $('letter'), welcome = $('welcome'), secrets = $('secrets');
const narrow = matchMedia('(max-aspect-ratio: 11/10)'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
let still = reduce.matches;
let noticeTimer, finishAfter=0, highlightTimer;
const found=new Set();
function notice(message, delay=3200) {
  clearTimeout(noticeTimer);
  $('notice').textContent = message;
  $('notice').classList.add('on');
  noticeTimer = setTimeout(()=>$('notice').classList.remove('on'), delay);
}
function pressedLabel(el, label) {
  el.setAttribute('aria-label',label);
  el.title = label;
}
const spreads = [
 ['Кокшетау  ·  00:00','Вечер добрый, милая ~','Сначала по моему времени :3',
  'У меня в Кокшетау уже Новый год, а у тебя в Москве ещё десять вечера. Я собирался дождаться твоих двенадцати, честно)',
  'С Новым годом, Софи ❤️',
  'Выздоравливай поскорее, солнышко. Я бы сейчас лёг рядом с тобой и гладил тебя по голове, пока ты не уснёшь.',
  'Если уже засыпаешь, спи, милая. Можешь мне пока не отвечать. Остальное дочитаешь утром ~'],
 ['29 октября','Помнишь ту книжку?','«Сумеречные охотники»',
  'Вот спроси меня, чем я занимался 29 октября. Да я без понятия уже)',
  'А как ты радовалась, что забрала «Сумеречных охотников», помню. У тебя в тот день ещё и вечер оказался свободным. Всё, можно читать!',
  'Мне так понравилось, как ты об этом рассказывала, Софи. Сижу у себя в Кокшетау и радуюсь, что у моей девочки наконец-то есть время на книжку)'],
 ['Декабрь','Два бинокля, Софи))','Мне тогда тот, который останется)',
  'Я до сих пор представляю, как ты на концерте достаёшь сначала один бинокль, потом второй и сравниваешь, в какой лучше видно.',
  'Увидеть сразу четверых любимых артистов за один вечер! Милая, я твоё голосовое с такой улыбкой слушал, как будто сам там с тобой побывал)',
  'Когда пойдём вдвоём, можешь смело отдать мне тот, в который хуже видно. Я всё равно половину времени буду на тебя смотреть :3'],
 ['Кокшетау  ·  Москва','А у меня так же','Я запомнил, что ты мне тогда написала.',
  '«Порою достаточно тишины и знания, что ты рядом».',
  'Софи, я ведь тоже иногда открываю нашу переписку, чтобы тебе что-нибудь написать. Сижу, думаю, с чего начать… Вроде всё уже рассказал за день.',
  'А я просто соскучился.',
  'Интересно, сколько раз я в итоге спрашивал у тебя, поела ли ты, вместо того чтобы так и написать))'],
 ['Когда я приеду','У меня предложение)','Покажешь мне свою Москву?',
  'К тому времени, когда я приеду, ты уже закончишь учёбу. Давай отметим это вдвоём? Очень хочу поздравить тебя лично, пусть и с опозданием.',
  'Ты рассказывала, что присматриваешь места в Москве, куда меня сводить. Я пока понятия не имею, где мы будем гулять. Зато уже знаю, чем закончится прогулка)',
  'Дойдём до твоего подъезда, я тебя обниму, поцелую и…',
  '«Софи, а давай ещё кружок вокруг дома?»'],
 ['Москва  ·  00:00','С Новым годом, Софи!','А теперь уже по твоему времени ~',
  'Вот и у тебя двенадцать. А у меня в Кокшетау два часа ночи.',
  'Знаешь, что я загадал в свою полночь? Чтобы ты поскорее поправилась. А в твою хочу загадать кое-что для нас с тобой.',
  'Хочу как-нибудь поставить фильм на паузу, потому что ты уснула. Взять по привычке телефон, чтобы написать тебе «Сладких снов», и только тут сообразить, что ты же у меня на плече спишь.',
  'И можно просто поцеловать тебя в лоб и сказать это на ушко.',
  'Очень хочу к тебе, милая. Я тебя люблю ~']
];

const months = [
 ['Январь','Ещё выходных!',
  'Я бы тебе, Софи, продлил праздники ровно на столько дней, сколько ты болеешь. По-моему, так было бы честно. Поправляйся, милая. Хочу, чтобы ты ещё успела нагуляться по Москве, пока там везде гирлянды)'],
 ['Февраль','В первый ряд',
  'Милая, желаю тебе достать билеты на спектакль, на который ты больше всего хочешь попасть. В самый первый ряд, посередине. Чтобы оба твоих бинокля так и пролежали весь вечер в сумке))'],
 ['Март','Наша песня',
  'Вот бы этой весной найти песню, про которую мы с тобой оба скажем «Это же про нас!» Представляешь, милая, ты идёшь по Москве, я по Кокшетау, а в наушниках у нас играет одна и та же песня ~'],
 ['Апрель','Погладь и за меня',
  'Пусть тебе на прогулке попадётся самый ласковый кот во всей Москве. Такой, который сам подставит лоб под ладонь, а как только уберёшь руку, тут же начнёт бодаться и требовать ещё)'],
 ['Май','Первый курс',
  'Софи, я очень горжусь тем, что ты поступила. Желаю тебе спокойно закончить первый курс и всё сдать с первого раза. А я за тебя кулачки подержу ~'],
 ['Июнь','Куда бы ты поехала?',
  'Ты мне рассказывала, куда хочешь сводить меня в Москве. А куда ты сама давно мечтаешь съездить, милая? Вот туда я тебе и желаю попасть этим летом. Буду рад, если потом покажешь мне фотографии ~'],
 ['Июль','Ещё одну!',
  'Знаешь, какие фотографии мне нравятся? Когда все уже попозировали, кто-то ляпнул глупость, а вас всё ещё снимают. Побольше тебе таких кадров, Софи. Люблю, когда ты смеёшься)'],
 ['Август','Две звезды',
  'Желаю тебе увидеть сразу две падающие звезды. Первую можно спокойно потратить на «Ой, смотри!»)) А пока летит вторая, успеть загадать желание. И чтоб оно обязательно сбылось, милая ~'],
 ['Сентябрь','У меня получилось!',
  'Софи, я очень хочу, чтобы у тебя получилось то, в чём ты сейчас сомневаешься. И чтоб ты потом ходила довольная весь день и думала, какая же ты всё-таки молодец. Я тебе это и сам скажу, конечно)'],
 ['Октябрь','Почитаем вдвоём?',
  'Желаю тебе найти книгу, от которой будет сложно оторваться. А давай я тоже её прочту, Софи? Интересно, нам с тобой понравятся одни и те же герои или будем до ночи спорить в переписке?))'],
 ['Ноябрь','Под одеяло',
  'Милая, желаю тебе таких выходных, когда просыпаешься, смотришь на время, вспоминаешь, что никуда не надо, и довольная засыпаешь обратно. Шарфику только оставь хоть краешек одеяла, пожалуйста))'],
 ['Декабрь','Твой 2027-й',
  'Софи, я хочу в конце декабря спросить тебя, какой день в этом году был самым счастливым. И чтобы ты в ответ прислала мне целый список, потому что выбрать один так и не смогла ~']
];

const keepsakes = [
 ['скучаешь','Я по тебе тоже, милая',
  'Я иногда, пока мы переписываемся, пытаюсь представить, с каким выражением лица ты мне всё это пишешь. Особенно когда мне надо понять, ты сейчас серьёзно или опять издеваешься надо мной))',
  'Вот увижу тебя в Москве и наконец-то разберусь.',
  'Хотя кого я обманываю. В первый день ты от меня, боюсь, только «Мъ?» и будешь слышать. Я же на тебя засмотрюсь и забуду, о чём мы говорили)'],
 ['день так себе','Иди сюда, солнышко',
  '*бережно обнял, поцеловал в щёку*',
  'Я знаю, что, если бы ты сейчас была рядом, я бы первым делом спросил, что случилось. А потом так и держал бы тебя в объятиях, пока ты мне всё рассказываешь.',
  'Можешь, кстати, и не рассказывать. Давай я тебя ещё немножко пообнимаю ~'],
 ['у тебя получилось','Я так за тебя рад!',
  'Вот сижу сейчас, пишу тебе это письмо и гадаю, по какому поводу ты его откроешь)',
  'Знаешь, чего мне сейчас больше всего хочется? Услышать, как ты взахлёб рассказываешь мне, как всё прошло, а потом вспоминаешь, что самое интересное забыла рассказать)',
  '*крепко обнял и расцеловал*'],
 ['не спится','Хмъ… Не спим?',
  'Ты ведь хотела посмотреть на меня в естественной среде обитания?)',
  'Представь, сижу я за компом, играю в osu! Уже который раз дохожу до одного и того же места и промахиваюсь. Поворачиваюсь, а ты всё это время за мной наблюдаешь.',
  'Ну, теперь-то я на этом месте точно не промахнусь. Я до него от смущения не дойду))',
  'Всо, выключаю. Подвинь там немножко Шарфика, я к тебе.',
  'Сладких снов, Софи ~'],
 ['захочешь','Просто так)',
  'Милая, как ты это делаешь?',
  'Я тебе пишу, что у меня всё отлично. Смотрю на сообщение. Вроде бы вполне убедительно написал. А ты уже по знакам препинания поняла, что у меня что-то не так.',
  'Я иногда ворчу, что от тебя ничего не скроешь. А сам рад до безобразия, что ты меня так хорошо знаешь.',
  'Я тебя люблю, Софи. Вот, захотелось ещё раз сказать)']
];

const bonus={place:'На верхушке ёлки',heading:'Спасибо тебе, милая',
 lines:[
 '«Как у тебя день проходит?»',
 'Софи, ты сама разболелась, а всё равно спросила, как я там. Мне в тот момент так захотелось тебя обнять.',
 'Я ведь иногда ещё днём прикидываю, что расскажу тебе вечером. Особенно если какую-нибудь глупость сморозил и уже знаю, на каком месте ты засмеёшься))',
 'Как же я рад, что у меня есть ты.'
 ],next:'К ёлке'};
const signature='Максим ❤️';
const all=selector=>Array.from(document.querySelectorAll(selector));
const btn=(name,fn)=>{const el=document.createElement('button');el.type='button';el.textContent=name;el.onclick=fn;return el};
const pad=n=>String(n).padStart(2,'0');
const focus=el=>el.focus({preventScroll:true});
const replay=(el,cl='flip')=>{el.classList.remove(cl);void el.offsetWidth;el.classList.add(cl)};
const label=(el,title)=>el.setAttribute('aria-label',title);
const paras=(target,lines)=>target.replaceChildren(...lines.map(text=>{let p=document.createElement('p');p.textContent=text;return p}));
function remember(key,set){
 try{localStorage.setItem('twoMidnights27.'+key,JSON.stringify([...set]))}catch{}
}
function recalled(key,allowed){
 try{const got=JSON.parse(localStorage.getItem('twoMidnights27.'+key));
 return new Set(got.filter(i=>allowed.includes(i)))}catch{return new Set()}
}
const notes={
  tea:{place:'У чашек',heading:'Милая, ты поела?',
  lines:['Да, я и тут спрошу))',
  'Интересно, когда я наконец смогу сам тебе что-нибудь приготовить, ты мне дашь это сделать или выгонишь с кухни после первой же попытки?',
  'А чай не считается :3'],next:'Назад'},
  scarf:{place:'На шарфе',heading:'Я за Шарфика переживаю)',
  lines:['У него же было своё одеяло, Софи. Своё. И то ты у него ночью отобрала))',
  'Я вот теперь думаю, мне со своим к тебе ехать или это всё равно не поможет?..'],next:'Назад'},
  moon:{place:'В снежном шаре',heading:'Я тебя люблю, Софи!',
  lines:['Всо, я первый :3',
  'Мы с тобой в прошлый раз так и не выяснили, кто кому первым в любви признался. В этом году у меня целых два часа форы))'],next:'Назад'}
};
let openLetterIndex=-1;
const letterText=$('letterText');
function letterEdge(){
 letterText.classList.toggle('more',letterText.scrollHeight-letterText.clientHeight-letterText.scrollTop>3);
}
letterText.addEventListener('scroll',letterEdge,{passive:true});
if(window.ResizeObserver){
 const observer=new ResizeObserver(letterEdge);
 observer.observe(letterText);observer.observe($('message'));
}
let letterSwipe=null;
letter.addEventListener('touchstart',e=>{
 letterSwipe=null;
 if(openLetterIndex<0||e.touches.length!==1||window.visualViewport?.scale>1.02)return;
 const p=e.touches[0];
 letterSwipe={x:p.clientX,y:p.clientY,index:openLetterIndex};
},{passive:true});
letter.addEventListener('touchcancel',()=>{letterSwipe=null},{passive:true});
letter.addEventListener('touchend',e=>{
 const from=letterSwipe;
 letterSwipe=null;
 if(!from||!letter.open||e.touches.length||from.index!==openLetterIndex)return;
 const p=e.changedTouches[0],dx=from.x-p.clientX,dy=from.y-p.clientY;
 if(Math.abs(dx)<48||Math.abs(dx)<Math.abs(dy)*1.55)return;
 if(e.cancelable)e.preventDefault();
 openEnvelope(from.index+Math.sign(dx));
},{passive:false});
function note(content){
  openLetterIndex=content.index??-1;
  $('previousLetter').hidden=openLetterIndex<0;
  $('nextLetter').hidden=openLetterIndex<0;
  $('previousLetter').disabled=openLetterIndex<=0;
  $('nextLetter').disabled=openLetterIndex>=keepsakes.length-1;
  $('page-title').setAttribute('aria-live','polite');
  shut();stopHints();
  $('place').textContent=content.place;
  $('page-title').textContent=content.heading;
  paras($('message'),content.lines);
  $('sign').textContent=content.signature||'';
  $('next').textContent=content.next;
  if(!letter.open)letter.showModal();
  focus(letterText);letter.scrollTop=letterText.scrollTop=0;letterEdge();
}
$('next').onclick=$('close').onclick=()=>letter.close();
letter.addEventListener('click',e=>{
  if(e.target!==letter)return;
  const r=letter.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)letter.close();
});
function stopHints(){
 clearTimeout(highlightTimer);
 secrets.classList.remove('show');
 $('reveal').setAttribute('aria-pressed','false');
}
function hint(){
 if(secrets.classList.contains('show'))return stopHints();
 secrets.classList.add('show');$('reveal').setAttribute('aria-pressed','true');
 highlightTimer=setTimeout(stopHints,12000);
 notice('Посмотри на шар, чашки и шарф. Нажми на огонёк.');
}
function progress(){
 const msg=found.size===Object.keys(notes).length?'Показать записки':found.size?'Записки · '+found.size+' из 3':'Найти записки';
 $('reveal').querySelector('span').textContent=msg;
 $('clues').lastChild.textContent=msg;
}
for(const key of recalled('stars',Object.keys(notes))){
 found.add(key);
}
progress();
for(const item of all('.spark'))item.onclick=()=>{
 const key=item.dataset.key;
 found.add(key);remember('stars',found);progress();note(notes[key]);
};
$('reveal').hidden=false;$('reveal').onclick=hint;
$('clues').onclick=()=>{go('home');hint()};
$('open').onclick=document.querySelector('[data-key=seal]').onclick=()=>go('book');
const player=$('player'),menu=$('chapters');
function shut(){
 player.hidden=menu.hidden=true;
 $('sound').setAttribute('aria-expanded','false');$('menu').setAttribute('aria-expanded','false');
}
function togglePanel(panel,button){
 const opening=panel.hidden;
 shut();
 if(opening){
   panel.hidden=false;panel.scrollTop=0;button.setAttribute('aria-expanded','true');
 }
}
$('menu').onclick=()=>togglePanel(menu,$('menu'));
for(const el of all('.dismiss')) el.onclick=()=>{focus(menu.hidden?$('sound'):$('menu'));shut()};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))shut()},{passive:true});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))shut()});
const audio=$('track'),sound=$('sound'),tracks=['river','jazz'],songButtons=all('.song');
let playing=0,wantsMusic=true,seekHold=false,playRequest=0;
const startEvents=['pointerup','touchend','click','keydown'];
function musicState(){
 const on=wantsMusic&&!audio.paused&&!audio.ended;
 sound.setAttribute('aria-pressed',String(on));
 songButtons.forEach((b,i)=>{
   const active=on&&playing===i;
   b.classList.toggle('chosen',playing===i);
   b.setAttribute('aria-pressed',String(active));
   label(b,(active?'Пауза, ':'Включить, ')+b.querySelector('span').firstChild.textContent);
 });
}
function waitForInput(wait){
 for(const type of startEvents){
  if(wait)document.addEventListener(type,startOnInput,{capture:true,passive:true});
  else document.removeEventListener(type,startOnInput,true);
 }
}
function startOnInput(e){
 if(!e.isTrusted||!wantsMusic||document.hidden||!audio.paused||e.target.closest?.('.song'))return;
 if(e.type==='keydown'&&(e.repeat||e.ctrlKey||e.metaKey||e.altKey||['Escape','Shift','Control','Meta','Alt'].includes(e.key)))return;
 playMusic();
}
async function playMusic(){
 if(document.hidden||!wantsMusic)return;
 const request=++playRequest;
 try{
  await audio.play();
  if(request===playRequest)waitForInput(false);
 }catch(err){
  if(request!==playRequest||document.hidden||!wantsMusic)return;
  if(err.name==='NotAllowedError'){
   // A regular tap on the card can start audio in browsers that require input.
   waitForInput(true);
  }else if(err.name!=='AbortError'){
   wantsMusic=false;
   waitForInput(false);
   notice('Музыка не загрузилась. Нажми на трек ещё раз.');
  }
 }
 musicState();
}
function choose(idx){
 wantsMusic=true;
 if(idx!==playing){
  playing=idx;audio.src='assets/'+tracks[idx]+'.mp3';
  $('seek').value=0;$('total').textContent=idx?'1:06':'1:12';
 }
 playMusic();
}
songButtons.forEach((b,i)=>b.onclick=()=>{
 if(playing===i&&!audio.paused){
  wantsMusic=false;audio.autoplay=false;playRequest++;waitForInput(false);audio.pause();musicState();
 }else choose(i);
});
if(document.hidden)audio.autoplay=false;
audio.volume=.58;
$('volume').oninput=e=>audio.volume=Number(e.target.value)/100;
if(Math.abs(audio.volume-.58)>.01)document.querySelector('.volume').hidden=true;
const timeString=s=>Math.floor(s/60)+':'+pad(Math.floor(s)%60);
function updateTime(){
 const length=audio.duration;
 if(!Number.isFinite(length)||!length)return;
 $('total').textContent=timeString(Math.round(length));
 if(!seekHold)$('seek').value=audio.currentTime/length*1000;
 $('elapsed').textContent=timeString(audio.currentTime);
}
$('seek').oninput=e=>{if(Number.isFinite(audio.duration)){seekHold=true;audio.currentTime=+e.target.value/1000*audio.duration}};
$('seek').onchange=()=>seekHold=false;
audio.addEventListener('timeupdate',updateTime);
audio.addEventListener('loadedmetadata',updateTime);
audio.addEventListener('playing',musicState);audio.addEventListener('pause',musicState);
audio.addEventListener('ended',()=>{if(wantsMusic)choose(1-playing)});
sound.onclick=()=>togglePanel(player,sound);
musicState();
waitForInput(true);
playMusic();

const gallery=$('gallery');
$('closePhoto').onclick=()=>gallery.close();
gallery.addEventListener('click',e=>{if(e.target===gallery)gallery.close()});
function viewPhoto(greeting){
 $('keepsake').hidden=$('download').hidden=!greeting;
 $('largePhoto').hidden=greeting;
 $('underPhoto').textContent=greeting?'Чтобы сохранить открытку, нажми на кнопку или подержи палец на картинке.':$('caption').textContent;
 $('underPhoto').classList.toggle('instruction',greeting);
 gallery.showModal();gallery.scrollTop=0;
}
$('picture').onclick=()=>{
 $('largePhoto').style.backgroundPosition=$('picture').style.backgroundPosition;
 label($('largePhoto'),artDescriptions[current]);viewPhoto(false);
};
let current=0,scrollDown=false;
function canReadMore(){
 const box=$('spread');
 if($('book').hidden||!box.clientHeight)return;
 scrollDown=box.scrollHeight-box.scrollTop-box.clientHeight>16;
 const next=scrollDown?'Дочитать':current===5?'К ёлке':'Дальше';
 $('forward').classList.toggle('more',scrollDown);
 if($('forward').textContent!==next)$('forward').textContent=next;
 label($('forward'),next);
}
$('spread').addEventListener('scroll',canReadMore,{passive:true});
if(window.ResizeObserver){
 const observer=new ResizeObserver(canReadMore);
 observer.observe($('spread'));observer.observe($('prose'));observer.observe($('print'));
}
document.fonts.ready.then(canReadMore);
const artDescriptions=['Запечатанное письмо у окна и бумажный самолётик','Книга и чай у окна в дождь','Два бинокля в концертном зале','Голосовое сообщение и наушники у окна поезда','Карта Москвы с маршрутом и сердцем','Двое идут под огнями заснеженной Москвы'];
function page(n){
 if(n<0){go('home');return}
 if(n>=spreads.length){go('tree');return}
 const [mark,title,caption,...paragraphs]=spreads[n];
 const direction=n>=current?1:-1;
 current=n;
 $('picture').style.backgroundPosition=(n%3)*50+'% '+Math.floor(n/3)*100+'%';
 label($('picture'),'Увеличить иллюстрацию. '+artDescriptions[n]);
 $('caption').textContent=caption;
 $('postmark').textContent=mark;
 $('salute').textContent=title;
 paras($('prose'),paragraphs);
 $('signed').textContent=n===5?signature:'';
 $('pageNo').textContent=pad(n+1)+' / '+pad(spreads.length);
 $('prev').textContent=n?'Назад':'В начало';
 $('forward').textContent=n===5?'К ёлке':'Дальше';
 $('spread').scrollTop=$('book').scrollTop=0;
 $('spread').style.setProperty('--angle',direction*12+'deg');
 replay($('spread'),'turning');
 focus($('salute'));canReadMore();
}
$('prev').onclick=()=>page(current-1);
$('forward').onclick=()=>{
 canReadMore();
 if(scrollDown){const el=$('spread');el.scrollBy({top:Math.max(el.clientHeight-52,75),behavior:still?'instant':'smooth'});}
 else page(current+1);
};
const points=[[70.8,21],[65.4,30.1],[76.6,30.2],[60.6,41],[70.6,40],[80.9,41.2],[57.2,52],[66.9,51.4],[76.4,52.5],[85.8,52.4],[62.1,63.8],[72.6,63.7]];
const ornaments=[],seen=recalled('tree',months.map((m,i)=>i));
let month=-1;
points.forEach(([x,y],i)=>{
 const b=btn(i+1,()=>showMonth(i));
 b.className='bauble';b.style.cssText='left:'+x+'%;top:'+y+'%;--delay:-'+i*.53+'s';
 b.title=months[i][0];
 $('branches').append(b);ornaments.push(b);
});
function showMonth(i){
 month=i;
 if(i>=0&&!seen.has(i)){seen.add(i);remember('tree',seen)}
 const complete=seen.size===months.length;
 const selected=months[i];
 // The label describes this ornament, even after all twelve have been opened.
 $('score').textContent=selected?selected[0]+' · '+(i+1)+' из '+months.length:'2027 · 12 пожеланий';
 $('monthTitle').textContent=selected?selected[1]:'Софи, выбирай)';
 $('blessing').textContent=selected?selected[2]:'На каждом шарике по пожеланию. Можешь листать по порядку или выбрать любой. Когда зажгутся все двенадцать, нажми на звезду ~';
 ornaments.forEach((b,j)=>{
  b.classList.toggle('lit',seen.has(j));
  b.setAttribute('aria-pressed',String(j===i));
  label(b,months[j][0]+(seen.has(j)?', открыто':''));
 });
 const last=i===months.length-1;
 const previous=months[i-1]?.[0]||'К началу ёлки';
 $('earlier').hidden=i<0;
 label($('earlier'),i>0?'Назад, '+previous.toLowerCase():previous);
 $('earlier').title=previous;
 $('nextMonth').textContent=last?'К окну':months[i+1][0];
 $('skipMonths').hidden=last;
 $('scrollCue').hidden=!last;
 $('treeNote').hidden=!complete;
 $('topstar').classList.toggle('bright',complete);
 $('topstar').title=complete?'Записка на верхушке':'Звезда на верхушке';
 label($('topstar'),$('topstar').title);
 replay($('monthText'));$('monthRead').scrollTop=0;
}
function turnMonth(step){
 const next=month+step;
 if(next===months.length)return go('date');
 if(next< -1)return backChapter();
 showMonth(next);
 if(next===-1)focus($('monthTitle'));
}
$('earlier').onclick=()=>turnMonth(-1);
$('further').onclick=()=>turnMonth(1);
$('topstar').onclick=$('treeNote').onclick=()=>{
 if(seen.size===months.length)note({...bonus,signature});
 else notice('Открой остальные шарики, и звезда зажжётся. Открыто '+seen.size+' из '+months.length+'.');
};
showMonth(-1);

const gifts=[
 ['Тебе с сахаром?','Я бы сейчас с удовольствием сходил тебе на кухню за чаем. А потом вспомнил бы, что я у тебя первый раз и понятия не имею, где ты кружки держишь. Софи, в каком шкафчике хоть искать?))','Выздоравливай, солнышко ~'],
 ['Видишь сопку?','За окном у тебя Москва, а в телефоне мой Кокшетау. Я ведь тоже хочу когда-нибудь показать тебе свой город. Интересно, сколько мы с тобой успеем пройти, прежде чем я первый пожалуюсь, что замёрз))','Жду того дня, когда смогу тебя обнять.'],
 ['Только тсс...','Шарфику пока не говори, что я тебе тут ещё одного подселил. Хотя... Я этому специально шарфик подобрал, чтобы они поладили :3','Крепко-крепко обнимаю ~']
];
let gift=-1,postcardURL;
const firstGreeting=[$('giftTitle').textContent,$('giftText').textContent];
for(const el of all('[data-gift]')){
 el.setAttribute('aria-pressed','false');
 el.onclick=()=>{
  gift=Number(el.dataset.gift);
  for(const b of all('[data-gift]'))b.setAttribute('aria-pressed',String(Number(b.dataset.gift)===gift));
  $('giftTitle').textContent=gifts[gift][0];
  $('giftText').textContent=gifts[gift][1];
  replay($('greeting'));$('windowRead').scrollTop=0;
 };
}
// The keepsake is rendered entirely on this phone.
$('save').onclick=async()=>{
 const c=document.createElement('canvas'),img=new Image(),b=$('save');
 b.disabled=true;$('saveLabel').textContent='Секунду…';
 const line=gift<0?'Я очень тебя люблю, милая ~':gifts[gift][2];
 try{
  img.src='assets/globe-tall.webp';
  await Promise.all([img.decode(),document.fonts.load('152px Hand','Софи'),document.fonts.load('94px Cormorant','С Новым годом'),document.fonts.load('32px Manrope','МОСКВА')]);
  c.width=img.naturalWidth;c.height=img.naturalHeight;
  const g=c.getContext('2d');g.drawImage(img,0,0);
  g.textAlign='center';g.fillStyle='#ffda9c';
  g.font='32px Manrope';g.fillText('✦      2 0 2 7      ✦',c.width/2,224);
  g.fillStyle='#fff3d9';g.font='94px Cormorant';g.fillText('С Новым годом,',c.width/2,355,c.width*.90);
  g.fillStyle='#ffda9c';g.font='152px Hand';g.fillText('Софи ♡',c.width/2,510);
  g.fillStyle='#fff3d9';g.font='50px Hand';g.fillText(line,c.width/2,602,c.width*.87);
  g.save();
  g.font='60px Hand';
  const name=signature.split(' ')[0],ink=g.measureText(name).width;
  g.fillStyle='#ffdf9f';g.fillText(name,c.width/2-27,690);
  g.translate(c.width/2+ink/2+9,671);
  g.beginPath();g.moveTo(0,20);g.bezierCurveTo(-6,14,-24,4,-21,-9);
  g.bezierCurveTo(-19,-21,-5,-21,0,-12);g.bezierCurveTo(6,-21,19,-21,21,-9);
  g.bezierCurveTo(24,4,6,14,0,20);g.fillStyle='#ff5053';g.fill();g.restore();

  g.font='26px Manrope';g.fillStyle='#ffdeaa';g.fillText('КОКШЕТАУ     ·     МОСКВА',c.width/2,1775);
  if(stage.dataset.mode!=='date')return;
  const png=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
  if(!png)throw Error('PNG');
  if(postcardURL)URL.revokeObjectURL(postcardURL);
  postcardURL=URL.createObjectURL(png);
  $('keepsake').src=$('download').href=postcardURL;
  viewPhoto(true);
 }catch{notice('Открытка пока не загрузилась. Попробуй ещё раз.')}
 finally{$('saveLabel').textContent='Сохранить';b.disabled=false}
};
function openEnvelope(index){
 if(!keepsakes[index])return;
 const [,heading,...lines]=keepsakes[index];
 note({place:'Письмо '+(index+1)+' из '+keepsakes.length,heading,lines,index,signature,next:'К письмам'});
}
$('previousLetter').onclick=()=>openEnvelope(openLetterIndex-1);
$('nextLetter').onclick=()=>openEnvelope(openLetterIndex+1);
keepsakes.forEach(([when],index)=>{
 const b=btn('',()=>openEnvelope(index));
 b.setAttribute('aria-haspopup','dialog');
 const envelope=document.createElement('span');envelope.className='env';envelope.setAttribute('aria-hidden','true');
 const seal=document.createElement('i');seal.textContent='♡';envelope.append(seal);
 b.append(envelope,document.createTextNode(when));
 b.style.setProperty('--angle',[-6,3,-2,5,-4][index]+'deg');
 b.style.setProperty('--delay',index*.07+'s');
 $('envelopes').append(b);
});
const chapterNames={tree:'К письму',date:'К ёлке',wish:'К окну',letters:'К салюту'};
function go(dest,back=false){
 shut();stopHints();clearSky();finishAfter=0;
 $('notice').classList.remove('on');$('sparkHint').hidden=true;
 if(dest==='home'&&stage.dataset.mode==='letters'){
  showMonth(-1);gift=-1;
  [$('giftTitle').textContent,$('giftText').textContent]=firstGreeting;
  for(const b of all('[data-gift]'))b.setAttribute('aria-pressed','false');
 }
 stage.dataset.mode=dest;
 const home=dest==='home';
 const backLabel=chapterNames[dest];
 $('chapterBack').hidden=!backLabel;
 $('backLabel').textContent=backLabel||'';
 document.querySelector('.brand').hidden=!!backLabel;
 welcome.hidden=secrets.hidden=$('routebar').hidden=!home;
 for(const item of all('.scene,#wish'))item.hidden=item.id!==dest;
 for(const b of all('#chapters [data-go]')){
   if(b.dataset.go===dest)b.setAttribute('aria-current','page');
   else b.removeAttribute('aria-current');
 }
 if(dest==='book')page(back?spreads.length-1:0);
 if(dest==='tree')$('monthRead').scrollTop=0;
 if(dest==='date')$('windowRead').scrollTop=0;
 if(dest==='wish'){
  $('wish').scrollTop=0;
  document.querySelector('.wishPanel').hidden=back;
  $('end').hidden=true;
  if(back)finishShow();
  else focus($('launch'));
 }
 if(home)focus($('open'));
 else if(dest!=='book'&&dest!=='wish'){
   $(dest).scrollTop=0;
   focus($(dest).querySelector('h2'));
 }
 if(still)paint(0);else beginFrame();
}
for(const el of all('[data-go]'))el.onclick=()=>go(el.dataset.go);
menu.querySelector('[data-go="home"]').setAttribute('aria-current','page');
function backChapter(){
 const previous={tree:'book',date:'tree',wish:'date',letters:'wish'}[stage.dataset.mode];
 if(previous)go(previous,true);
}
$('chapterBack').onclick=backChapter;
function stepCard(step){
 const mode=stage.dataset.mode;
 if(mode==='book')return page(current+step);
 if(mode==='tree')return turnMonth(step);
 if(step<0)return backChapter();
 if(mode==='home')go('book');
 else if(mode==='date')go('wish');
 else if(mode==='wish'){
  if(!$('end').hidden)go('letters');
  else if(!document.querySelector('.wishPanel').hidden)launch();
 }
}

// Native scrolling owns the text. Only a new gesture that starts at its
// boundary can turn the page. Artwork scrolls the same text as the card.
const panes={book:$('spread'),tree:$('monthRead'),date:$('windowRead'),wish:$('wish'),letters:$('letters')};
function canNavigate(e){
 return menu.hidden&&player.hidden&&!letter.open&&!gallery.open&&
   !e.target.closest?.('header,dialog,input,select,textarea,a')&&
   !(window.visualViewport?.scale>1.02)&&
   !(stage.dataset.mode==='wish'&&document.querySelector('.wishPanel').hidden&&$('end').hidden);
}
function atEdge(pane,step){
 if(!pane)return true;
 return step>0?pane.scrollHeight-pane.scrollTop-pane.clientHeight<=3:pane.scrollTop<=3;
}
function pageKey(){
 const mode=stage.dataset.mode;
 return mode+':'+(mode==='tree'?month:mode==='book'?current:mode==='wish'?$('end').hidden:'');
}
let touch=null;
stage.addEventListener('touchstart',e=>{
 touch=null;
 if(e.touches.length!==1||!canNavigate(e))return;
 const p=e.touches[0],pane=panes[stage.dataset.mode];
 touch={x:p.clientX,y:p.clientY,key:pageKey(),pane,
  forward:atEdge(pane,1),back:atEdge(pane,-1)};
},{passive:true});
stage.addEventListener('touchcancel',()=>{touch=null},{passive:true});
stage.addEventListener('touchend',e=>{
 const start=touch;
 touch=null;
 if(!start||e.touches.length||!canNavigate(e)||start.key!==pageKey())return;
 const p=e.changedTouches[0],dx=start.x-p.clientX,dy=start.y-p.clientY;
 const vertical=Math.abs(dy)>Math.abs(dx)*1.35;
 if(vertical?Math.abs(dy)<54:Math.abs(dx)<48||Math.abs(dx)<1.5*Math.abs(dy))return;
 const step=Math.sign(vertical?dy:dx);
 if(vertical&&!(step>0?start.forward:start.back)){
  if(start.pane&&!start.pane.contains(e.target)){
   start.pane.scrollBy({top:step*Math.max(Math.abs(dy),start.pane.clientHeight*.75),behavior:still?'instant':'smooth'});
  }
  return;
 }
 if(e.cancelable)e.preventDefault();
 stepCard(step);
},{passive:false});

// Wheel events from a trackpad often continue for a while after release.
// Keep each burst on the page where it started, including its momentum.
let wheel={time:-Infinity};
stage.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||!canNavigate(e))return;
 const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY)*1.4;
 const delta=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?window.innerHeight:1);
 if(!delta)return;
 const step=Math.sign(delta),now=performance.now(),pane=panes[stage.dataset.mode];
 if(now-wheel.time>185||wheel.step!==step){
  wheel={step,total:0,turned:false,reading:!horizontal&&!atEdge(pane,step)};
 }
 wheel.time=now;
 if(wheel.reading){
  if(pane&&!pane.contains(e.target)){if(e.cancelable)e.preventDefault();pane.scrollTop+=delta}
  return;
 }
 if(e.cancelable)e.preventDefault();
 if(wheel.turned)return;
 wheel.total+=Math.abs(delta);
 if(wheel.total>=45){wheel.turned=true;stepCard(step)}
},{passive:false});
window.addEventListener('keydown',e=>{
 if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||gallery.open)return;
 if(letter.open){
  if(openLetterIndex>=0&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();openEnvelope(openLetterIndex+(e.key==='ArrowLeft'?-1:1));
  }
  return;
 }
 if(e.key==='Escape'){
  if(!menu.hidden||!player.hidden){focus(menu.hidden?sound:$('menu'));shut()}
  else if(stage.dataset.mode!=='home')go('home');
  return;
 }
 if(e.target.tagName==='INPUT'||!menu.hidden||!player.hidden)return;
 const horizontal=['ArrowRight','ArrowLeft'].includes(e.key);
 if(!horizontal&&!['PageDown','PageUp','ArrowDown','ArrowUp'].includes(e.key))return;
 if(stage.dataset.mode==='wish'&&document.querySelector('.wishPanel').hidden&&$('end').hidden)return;
 const step=['ArrowRight','ArrowDown','PageDown'].includes(e.key)?1:-1;
 const pane=panes[stage.dataset.mode];
 e.preventDefault();
 if(!horizontal&&!atEdge(pane,step)){
  const height=e.key.startsWith('Page')?Math.max(50,pane.clientHeight-38):58;
  pane.scrollBy({top:height*step,behavior:'instant'});
 }else if(!e.repeat)stepCard(step);
});

// The clock labels are places in the story. They do not depend on a viewer's timezone.
const zones=[{id:'kokshetau',offset:5,midnight:Date.UTC(2026,11,31,19)}, {id:'moscow',offset:3,midnight:Date.UTC(2026,11,31,21)}];
let clockJob;
function clockTick(){
  clearTimeout(clockJob);
  const ms=Date.now();
  for(const zone of zones){
    const iso=new Date(ms+zone.offset*3600000).toISOString();
    const clock=$(zone.id);
    clock.dateTime=iso.slice(0,16)+'+0'+zone.offset+':00';
    const value=iso.slice(11,16);
    if(clock.textContent!==value) clock.textContent=value;
    if(ms>=zone.midnight && ms-zone.midnight<12000 && !zone.celebrated && !letter.open && !document.hidden && stage.dataset.mode==='home'){
      zone.celebrated=true;
      if(!still) celebrate(true);
      notice((zone.id==='moscow'?'В Москве':'В Кокшетау')+' уже 2027-й. С Новым годом, Софи!',5500);
    }
  }
  if(!document.hidden) clockJob=setTimeout(clockTick,60020-ms%60000);
}

const canvas=$('sky'), pen=canvas.getContext('2d',{alpha:true});
let width=1,height=1,dpr=1, raf=0, prev=0, sceneTime=0,wind=0, breeze=0, windReset,resizeJob;
let flakes=[],stars=[],rockets=[],pending=[],sparks=[],glows=[];
const tau=Math.PI*2;
const random=(lo,hi)=>lo+Math.random()*(hi-lo);
const mediaPositions={
 wide:[[.276,.925],[.367,.879],[.54,.933],[.642,.916],[.738,.18],[.684,.21],[.929,.089],[.982,.208],[.904,.76],[.738,.707],[.572,.297]],
 tall:[[.056,.884],[.15,.88],[.33,.891],[.499,.875],[.519,.489],[.119,.054],[.96,.48],[.873,.439],[.55,.783]]
};
function lightWindow(){
  const points=narrow.matches?mediaPositions.tall:mediaPositions.wide;
  $('lights').replaceChildren(...points.map(([x,y])=>{
    const light=document.createElement('i');
    light.style.cssText='left:'+x*100+'%;top:'+y*100+'%;--time:'+random(1.3,3.9)+'s;--delay:-'+random(1,6)+'s;--size:'+(narrow.matches?random(6,10):random(3.1,5))+'%';
    return light;
  }));
}
function snowflake(initial){
  const z=Math.random()**2;
  return {x:random(-10,width+10),y:initial?Math.random()*height:-4,
    size:.55+z*1.75, v:random(10,23)+z*28, drift:random(-5,8),offset:random(0,tau),alpha:random(.35,.97)};
}
function resize(){
  const box=stage.getBoundingClientRect();
  width=box.width;height=box.height;
  dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(3600000/(width*height)));
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  pen.setTransform(dpr,0,0,dpr,0,0);
  flakes=Array.from({length:Math.round(Math.min(255,Math.max(67,width*height/6400)))},()=>snowflake(true));
  stars=Array.from({length:Math.round(Math.min(75,Math.max(27,width/23)))},()=>({
    x:Math.random()*width,y:random(0,height*(narrow.matches ? .55:.43)),size:random(1.35,4.4),cycle:random(.5,1.94),phase:random(0,tau)
  }));
  if (still) paint(0);
}
function snow(){
  const w=narrow.matches ? .5 : .44;
  pen.fillStyle='#fff0bb';
  for(const star of stars){
    const a=.5+.5*Math.sin(star.cycle*sceneTime+star.phase);
    pen.globalAlpha=.13+a*a*.74;
    const size=star.size*(.22+.78*a);
    pen.beginPath();
    pen.moveTo(star.x-size*.7,star.y);pen.lineTo(star.x-.14*size,star.y-.17*size);
    pen.lineTo(star.x,star.y-size);pen.lineTo(star.x+.17*size,star.y-.17*size);
    pen.lineTo(star.x+size*.7,star.y);pen.lineTo(star.x+.15*size,star.y+.2*size);
    pen.lineTo(star.x,star.y+size);pen.lineTo(star.x-.11*size,star.y+.16*size);
    pen.fill();
  }
  pen.fillStyle='#e2eeff';
  for(const f of flakes){
    const r=f.x/width;
    const fade=narrow.matches ? .76:(r<.42 ? .77:.77-Math.min(.24,(r-.42)*.85));
    const opacity=Math.min(1,Math.max(0,(fade-f.y/height)*9));
    const overLetters=(narrow.matches?f.y/height<.53:r<w);
    if(opacity===0) continue;
    pen.globalAlpha=opacity*f.alpha*(overLetters ? .29:.62)*(.82+.18*Math.sin(sceneTime+f.offset));
    pen.beginPath();pen.arc(f.x,f.y,f.size,0,tau);pen.fill();
  }
  pen.globalAlpha=1;
}
function drift(dt){
  wind+=(breeze-wind)*(1-Math.exp(-dt*1.25));
  for(let i=0;i<flakes.length;i++){
    let f=flakes[i];
    f.x+=dt*(f.drift+8*Math.sin(sceneTime*.7+f.offset)+wind*f.size);
    f.y+=dt*f.v;
    if(f.x<-5) f.x=width+4;
    if(f.x>width+5) f.x=-4;
    if(f.y>height*.8) flakes[i]=snowflake(false);
  }
}
stage.addEventListener('pointermove',e=>{
  if(still||e.pointerType!=='mouse') return;
  breeze=(e.clientX/width-.5)*28;
  clearTimeout(windReset);
  windReset=setTimeout(()=>breeze=0,1500);
},{passive:true});

const colors=['#ffce78','#ff9890','#ffe7ac','#afcaff','#fff3c9'];
function rocket(x,y,color,heart=false){
  const dx=random(-.055,.055)*width;
  rockets.push({x,y,dx,color,heart,progress:0,time:random(.64,.91),startY:height*(narrow.matches ? .67:.72)});
}
function celebrate(midnight=false){
  if(still) return;
  const pattern=narrow.matches?
   [[0,.24,.36,0],[.43,.73,.23,1],[1.1,.47,.17,3],[1.65,.79,.42,2],[2.1,.17,.19,1],[2.85,.50,.32,0,1]]:
   [[0,.38,.25,0],[.38,.67,.32,1],[.92,.82,.18,2],[1.32,.22,.35,3],[1.9,.62,.18,4],[2.15,.32,.14,1],[2.9,.50,.31,0,1]];
  for(const [delay,x,y,c,heart] of pattern) {
    pending.push({delay,x:midnight&&!narrow.matches ? .49+x*.45:x,y,color:colors[c],heart:!!heart});
  }
}
function burst(r){
  const size=Math.min(height*(narrow.matches ? .104:.164),width*.207);
  const number=r.heart?132:(narrow.matches?67:89);
  glows.push({x:r.x,y:r.y,color:r.color,age:0,radius:size});
  if(sparks.length>760)sparks.splice(0,sparks.length-760);
  for(let i=0;i<number;i++){
    const a=(i+Math.random()*.42)/number*tau;
    let dx,dy;
    if(r.heart){
      dx=1.2*Math.pow(Math.sin(a),3);
      dy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/13;
    } else {
      const v=size*random(.52,1.04)*(i%4===0 ? .6:1);
      dx=Math.cos(a)*v/size;dy=Math.sin(a)*v/size;
    }
    const base=size*(r.heart?1.42:1.65);
    sparks.push({x:r.x,y:r.y,vx:dx*base,vy:dy*base,age:0,life:random(1.25,2.45)+(r.heart ? .86:0),
      color:i%4?r.color:'#fff2c7',size:random(1.1,2.1),phase:random(0,tau),heart:r.heart});
  }
}
function fireworks(dt){
  for(let i=pending.length-1;i>=0;i--){
    const p=pending[i];p.delay-=dt;
    if(p.delay<=0){rocket(p.x*width,p.y*height,p.color,p.heart);pending.splice(i,1);}
  }
  pen.save();
  pen.globalCompositeOperation='lighter';pen.lineCap='round';
  for(let i=rockets.length-1;i>=0;i--){
    const r=rockets[i];
    r.progress+=dt/r.time;
    if(r.progress>=1){burst(r);rockets.splice(i,1);continue;}
    pen.fillStyle=r.color;
    for(let k=0;k<17;k++){
      const t=r.progress-k*.008;
      if(t<=0)break;
      const p=1-(1-t)*(1-t);
      pen.globalAlpha=1-k/17;
      pen.beginPath();pen.arc(r.x+(1-p)*r.dx,r.startY+(r.y-r.startY)*p,1.8-k*.075,0,tau);pen.fill();
    }
  }
  for (let i=glows.length-1;i>=0;i--){
    const f=glows[i];f.age+=dt;
    if(f.age>.72){glows.splice(i,1);continue;}
    const g=pen.createRadialGradient(f.x,f.y,0,f.x,f.y,f.radius);
    g.addColorStop(0,f.color);g.addColorStop(1,f.color+'00');
    pen.globalAlpha=.3*(1-f.age/.72);pen.fillStyle=g;
    pen.fillRect(f.x-f.radius,f.y-f.radius,2*f.radius,2*f.radius);
  }
  for(let i=sparks.length-1;i>=0;i--){
    const s=sparks[i];
    s.age+=dt;
    if(s.age>=s.life){sparks.splice(i,1);continue;}
    const t=s.age/s.life;
    const friction=Math.exp(-1.43*dt);
    const fall=(s.heart?13:38)/1.43;
    const travel=(1-friction)/1.43;
    s.x+=s.vx*travel;
    s.y+=fall*dt+(s.vy-fall)*travel;
    s.vx*=friction;
    s.vy=fall+(s.vy-fall)*friction;
    pen.globalAlpha=Math.min(1,(1-t)*2.1)*(.84+.16*Math.sin(s.phase+s.age*16));
    pen.strokeStyle=s.color;pen.lineWidth=s.size*(1.26-.56*t);
    pen.beginPath();pen.moveTo(s.x,s.y);pen.lineTo(s.x-s.vx*.065,s.y-s.vy*.065-.5);pen.stroke();
    if(i%3===0){
      pen.globalAlpha*=.48;
      pen.lineWidth*=.59;
      pen.beginPath();
      pen.moveTo(s.x-s.vx*.078,s.y-s.vy*.078);
      pen.lineTo(s.x-s.vx*.139,s.y-s.vy*.139);
      pen.stroke();
    }
  }
  pen.restore();
}
function fixedSky(){
  // A quiet, non-animated version of the heart above the last line.
  const q=Math.min(height*.061,width*.111);
  const y=height*(narrow.matches ? .195 : .16);
  pen.save();
  pen.fillStyle='#ffe2a7';pen.shadowBlur=6;pen.shadowColor='#ffbd55';
  for(let i=0;i<85;i++){
    const a=tau*i/85, dx=Math.sin(a)**3;
    const dy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;
    pen.globalAlpha=.78+Math.cos(i*4)*.21;
    pen.beginPath();
    pen.arc(width*.5+dx*q,y+dy*q,i%5===0?1.42:.89,0,tau);
    pen.fill();
  }
  pen.restore();
}
function paint(dt){
  pen.clearRect(0,0,width,height);
  sceneTime+=dt;
  if(dt>0) drift(dt);
  if(stage.dataset.mode!=='tree' && stage.dataset.mode!=='date')snow();
  if(!still){
    fireworks(dt);
    if(finishAfter>0){
      finishAfter-=dt;
      if(finishAfter<=0) finishShow();
    }
  }
  else if(stage.dataset.mode==='wish'&&!$('end').hidden) fixedSky();
}
function animate(now){
  if(document.hidden||still){raf=0;return;}
  const hot=pending.length||rockets.length||sparks.length;
  if(['tree','date'].includes(stage.dataset.mode)){raf=0;pen.clearRect(0,0,width,height);return;}
  if(!prev||now-prev>=1000/(hot?60:letter.open?12:32)-1) {
    const dt=prev?Math.min(.25,(now-prev)/1000):0;
    paint(dt);prev=now;
  }
  raf=requestAnimationFrame(animate);
}
function beginFrame(){
  if(!raf && !still && !document.hidden){prev=0;raf=requestAnimationFrame(animate);}
}
function clearSky(){
  pending=[];rockets=[];sparks=[];glows=[];
}
function toggleMotion(value){
  still=value;
  root.classList.toggle('still',still);
  root.classList.toggle('override',reduce.matches && !still);
  pressedLabel($('motion'),still?'Включить анимацию':'Приостановить анимацию');
  $('motion').querySelector('span').textContent=$('motion').title;
  if(still){
    cancelAnimationFrame(raf);raf=0;
    clearSky();
    if(stage.dataset.mode==='wish' && $('end').hidden && document.querySelector('.wishPanel').hidden) finishShow();
    paint(0);
  } else beginFrame();
  $('again').hidden=still;
}
$('motion').onclick=()=>toggleMotion(!still);
function finishShow(){
  finishAfter=0;$('sparkHint').hidden=true;
  if(stage.dataset.mode!=='wish')return;
  $('end').hidden=false;$('wish').scrollTop=0;
  $('end').querySelector('h2').focus({preventScroll:true});
  if(still)paint(0);
}
function launch(){
  document.querySelector('.wishPanel').hidden=true;
  $('end').hidden=true;
  finishAfter=0;
  if(still){finishShow();return;}
  clearSky();
  $('sparkHint').hidden=false;celebrate();
  finishAfter=5.55;
}
$('launch').onclick=launch;
$('again').onclick=launch;
stage.addEventListener('click', ev=>{
  if(stage.dataset.mode!=='wish' || ev.target.closest('button,header') || still || ev.clientY>height*.72 || rockets.length>=4)return;
  if(!document.querySelector('.wishPanel').hidden)return;
  rocket(ev.clientX,ev.clientY,colors[Math.floor(Math.random()*colors.length)]);
});
window.addEventListener('resize',()=>{
  cancelAnimationFrame(resizeJob);resizeJob=requestAnimationFrame(resize);
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    cancelAnimationFrame(raf);raf=0;
    clearTimeout(clockJob);audio.autoplay=false;audio.pause();
  } else {
    if(wantsMusic)playMusic();
    beginFrame();clockTick();
  }
});
const onChange=(m,fn)=>m.addEventListener?m.addEventListener('change',fn):m.addListener(fn);
onChange(narrow,()=>{ lightWindow();  resize(); });
onChange(reduce,e=>toggleMotion(e.matches));
lightWindow();
resize();
toggleMotion(still);
clockTick();
})();
