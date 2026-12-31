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
// Captions, illustrated spreads and little envelopes.
const spreads = [
 ['Кокшетау  ·  00:00','Вечер добрый, милая ~','Моя полночь. Первая из двух.',
 'Софи, я очень хочу, чтобы ты поскорее поправилась. Чтобы однажды утром ты открыла глаза и первым делом подумала, чем бы таким интересным сегодня заняться. Вот этого я тебе сейчас желаю больше всего.',
 'Можешь прочитать пару строчек и спокойно уснуть. Письмо я оставлю здесь, оно тебя дождётся. И отвечать мне сейчас совсем не обязательно.',
 'У меня в Кокшетау уже будет полночь, а у тебя в Москве только десять вечера. Так что с Новым годом я могу поздравить тебя дважды. Хотя я и оба раза, скорее всего, начну одинаково. «Милая, я тебя люблю»))'],
 ['Октябрь  ·  2026','Ещё одну главу?','Вот бы сейчас подлить тебе чаю.',
 'Помнишь, как ты забрала «Сумеречных охотников»? У тебя была новая книга и, что особенно важно, совершенно свободный вечер. Я до сих пор помню, как ты этому радовалась.',
 'Я тогда подумал, что мне бы хотелось хоть одним глазком на тебя посмотреть. Как ты устраиваешься поудобнее, открываешь первую страницу и всё, Софи для остального мира потеряна))',
 'Пусть у тебя в этом году будет вдоволь времени на то, что ты любишь. И сил, чтобы этим временем наслаждаться.'],
 ['Декабрь  ·  2026','А биноклей-то два))','Четыре артиста. Два бинокля. Одна ты.',
 'Ты шла слушать сразу четверых любимых артистов и взяла с собой два бинокля. А в итоге в тот, что нашёлся в квартире, видно было лучше. Софи, ну как же мне нравится, с какой основательностью ты подошла к вопросу :3',
 'А больше всего мне понравилось потом слушать, как ты об этом рассказываешь. Улыбался, пока шло голосовое.',
 'Пусть у тебя ещё много раз от восторга путаются мысли и хочется рассказать всё сразу. А я послушаю. Хоть сорок минут подряд.'],
 ['На связи  ·  вдвоём','Можно я помолчу?','Два города. И тишина одна на двоих.',
 'Однажды ты сказала, что порою достаточно тишины и знания, что я рядом. Я, кажется, тогда так и не объяснил, насколько хорошо тебя понял.',
 'Я люблю вспоминать, как мы засыпали на звонке. Вроде пора прощаться, уже и поговорить ни у кого из нас сил нет. А отключаться всё равно не хочется. Знакомо ведь?))',
 'Сегодня пусть вместо меня у тебя побудет это письмо. Я здесь, в Кокшетау, сижу, подбираю тебе слова и улыбаюсь. Представляю, как ты в Москве читаешь их с телефона.'],
 ['Однажды  ·  в Москве','Покажешь мне город?','Наш будущий маршрут ♡',
 'Ты рассказывала, как подбираешь места в Москве, куда хочешь меня отвести. А мне так хочется, чтобы, когда я наконец приеду к тебе, ты на полпути свернула с маршрута и сказала «Ой, а вот здесь я…»',
 'И всё. Можно забыть про достопримечательности. Я хочу знать, в каком сквере ты любишь посидеть, откуда открывается твой любимый вид и за каким поворотом начинается та самая история, которую ты уже рассказывала мне по телефону.',
 'Понимаешь, милая, мне очень интересно посмотреть на Москву твоими глазами.'],
 ['Москва  ·  00:00','А второе — про нас','Теперь твоя полночь, Софи.',
 'Когда у тебя в Москве наступит Новый год, у меня в Кокшетау будет уже два часа ночи. И я второй раз за эту ночь загадаю желание. В первый — чтобы ты поправилась. А теперь…',
 'Я хочу однажды поставить фильм на паузу, потому что ты уснула. По привычке потянуться за телефоном, чтобы написать тебе «сладких снов»…',
 'И вспомнить, что можно просто повернуться к тебе, поправить одеяло и поцеловать тебя в лоб. Вот это я и загадаю, милая.']
];
const months=[
 ['Январь','Утро без будильника','Желаю тебе начать год в своём темпе. Выспаться, отогреться под одеялом, а потом долго-долго выбирать, чем заняться. И пусть самым сложным решением за день будет, дочитать главу или всё-таки встать за мандаринами))'],
 ['Февраль','Без повода','Пусть тебе дарят цветы в самый обычный вторник. Просто потому, что кто-то шёл мимо, увидел их и подумал о тебе. А мне хотелось бы однажды увидеть, как ты сначала удивишься, а потом прижмёшь их к себе.'],
 ['Март','Твоим голосом','Желаю тебе хоть раз выйти с защиты проекта с мыслью «Господи, какая же я молодец». Потому что ты сама знаешь, сколько туда вложила. Я-то могу тебе это хоть каждый день говорить. А хочется, чтобы и ты себе поверила.'],
 ['Апрель','Пойдём пешком?','Пусть в первый по-настоящему тёплый день у тебя внезапно отменятся все дела. Чтобы можно было идти куда глаза глядят, фотографировать каждого встречного кота и вернуться засветло только потому, что дни наконец-то стали длиннее. Котов, кстати, много не бывает :3'],
 ['Май','На выдохе','Желаю тебе здоровья, Софи. Хочу, чтобы под конец учебного года у тебя оставались силы и потанцевать под любимую песню, и сорваться куда-нибудь вечером. А все эти «доделаю ночью» пусть хоть пару раз чудесным образом доделаются днём.'],
 ['Июнь','В первом ряду','Пусть тебе попадутся билеты на тот самый спектакль, на который ты давно хотела. На отличные места, откуда видно даже выражения лиц. Оба бинокля в этот раз торжественно оставляем дома. Хотя кого я обманываю, один ты всё равно возьмёшь))'],
 ['Июль','Побудем ещё чуть-чуть','Желаю тебе вечера с близкими людьми, когда все уже три раза попрощались, но никто так и не ушёл. Стоите у подъезда, смеётесь до слёз, и кто-нибудь обязательно начинает ещё одну историю. Пусть у тебя всегда будет кому сказать «а помнишь?».'],
 ['Август','Совсем рядом','Я иногда думаю о том, как прилечу к тебе в Москву. Вот бы однажды на твоё «Ты где?» ответить «Обернись». И чтобы ты обернулась. А потом мы бы стояли и обнимались посреди улицы, мешая людям нормально пройти. Извиняться за нас двоих буду я))'],
 ['Сентябрь','Сама разберусь :3','Пусть у тебя появится дело, ради которого захочется самой докопаться до каждой мелочи. Знаешь это чувство, когда ещё недавно медленно искала каждую букву, а тут вдруг целая строчка вслепую? Вот побольше тебе таких «ой, а я уже умею»!'],
 ['Октябрь','Твоя закладка','Пусть найдётся книга, которую захочется растянуть подольше и одновременно проглотить за ночь. А когда дойдёшь до любимого места, прочитай мне вслух пару строчек, ладно? Мне интересно, что именно заставит тебя остановиться на этой странице.'],
 ['Ноябрь','Тепло до кончиков пальцев','Хочу, чтобы в самые промозглые дни тебе было куда зайти погреться. Пусть в любимом кафе будет свободен столик у окна. Займёшь его, обхватишь горячую кружку обеими руками и будешь смотреть, как за окном падает первый снег. Интересно, у кого из нас он пойдёт раньше?'],
 ['Декабрь','Через год','Софи, пусть в следующем декабре, когда тебя спросят, что хорошего было за год, ты на секунду растеряешься. С чего вообще начинать? А потом расскажешь про то, о чём сейчас тихонько мечтаешь. Очень хочу, чтобы у тебя это сбылось.']
];
const keepsakes=[
 ['скучаешь','Я тоже, милая ~',
 'Мне иногда так хочется позвонить тебе, спросить, где ты, и услышать из соседней комнаты возмущённое «Юлиан, ты серьёзно?»))',
 'А пока я здесь, в Кокшетау, мне иногда хочется взять и пройти твою дорогу домой. Узнать, где у тебя вечно скользко, на каком углу пахнет выпечкой и где ты обычно сворачиваешь.',
 'Когда мне особенно тебя не хватает, я перечитываю наши сообщения. И вот теперь одно такое сообщение на случай, если ты тоже соскучилась, есть у тебя. Обнимаю, Софи ~'],
 ['день так себе','Софи, я с тобой',
 'Если бы я мог сейчас оказаться рядом, я бы сначала просто тебя обнял. Подольше. И ещё чуть-чуть, потому что мне самому мало.',
 'Я иногда сижу над твоим сообщением и думаю, что бы такого сказать, чтобы у тебя хоть немного отлегло. Пишу, стираю. Пишу опять. А сам всё это время хочу просто протянуть руку и погладить тебя по голове.',
 'Так что если вдруг я в такие минуты отвечаю медленно, теперь ты знаешь, что я там делаю. Люблю тебя, милая. И очень хочу, чтобы завтра тебе стало полегче.'],
 ['у тебя получилось','Ну-ка, рассказывай!',
 'Хочу знать, в какой момент ты поняла, что получилось. Ты сразу кому-нибудь написала? Или сидела с глупой довольной улыбкой и ещё раз перепроверяла, точно ли всё верно? Я бы вот перепроверил))',
 'Милая, я очень тобой горжусь. И если сейчас в голове мелькнуло «да ладно, там всего-то…», я всё равно хочу услышать каждую подробность.',
 'Сохрани что-нибудь на память об этом дне. Хотя бы фотографию того, что сейчас перед тобой. Потом покажешь мне.'],
 ['не спится','Закрывай глазки ~',
 'Представь, что ты всё-таки увидела меня в естественной среде обитания. Сижу, играю в osu!, в сотый раз промахиваюсь на одном и том же месте. Чувствую на себе твой взгляд. Теперь, разумеется, промахиваюсь на два такта раньше.',
 'Ты смеёшься, я снимаю наушники. Всо, на сегодня хватит. Вот бы мне сейчас сделать до тебя эти несколько шагов через комнату.',
 'Пока передаю свои объятия через Шарфика. Сладких снов, Софи. Целую тебя в макушку ♡'],
 ['захочется перечитать','За что я тебя люблю?',
 'У меня есть очень маленький пример. Я могу написать тебе, что у меня всё отлично, и через пару сообщений выяснится, что ты ещё по тому, как я расставил знаки препинания, поняла, что что-то не так.',
 'Я каждый раз немного в шоке, честно говоря)) И каждый раз думаю, как же хорошо, что ты так внимательно меня читаешь.',
 'Я тоже стараюсь тебя замечать. Надеюсь, ты это чувствуешь. И да, если ты открыла этот конверт просто за тем, чтобы ещё раз это услышать… Я люблю тебя, Софи.']
];
const bonus={place:'Тринадцатая записка',heading:'А это на любой день',
 lines:['Ты всё-таки открыла все двенадцать)) Я тут понял, что так и не поблагодарил тебя за одну вещь.',
 'Когда я умудрился пропустить регистрацию на рейс, ты села искать, как мне всё-таки добраться. Я тогда носился с этими билетами, а где-то за пару тысяч километров сидела ты и тоже думала, как меня оттуда вытащить.',
 'Софи, спасибо тебе. В следующий раз приеду в аэропорт пораньше. Особенно если лечу к тебе ♡'],next:'К ёлке'};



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
  tea:{place:'Записка у чашек',heading:'Тебе из какой?',
  lines:['Вот здесь обе наши кружки уже рядом. А я всё ещё в Кокшетау, ты в Москве. И я уже минут пять думаю, как здорово будет однажды, заваривая себе чай, просто крикнуть тебе «Милая, тебе тоже?»',
  'Подозреваю, что ты скажешь «нет», а потом будешь пить из моей))',
  'Поэтому я сразу сделаю две.'],next:'К снежному шару'},
  scarf:{place:'Записка на шарфе',heading:'Насчёт Шарфика…',
  lines:['Хмъ… Я помню, что у Шарфика было своё одеяло. И что посреди ночи он остался без него.',
  'Софи, у меня к тебе один вопрос. Сколько нам нужно одеял, чтобы к утру у меня осталось хотя бы одно? :3'],next:'К снежному шару'},
  moon:{place:'Внутри снежного шара',heading:'Кто первый?',
  lines:['Помнишь, мы с тобой пытались выяснить, кто из нас первым признался в любви?',
  'На всякий случай начну заранее, чтобы в новом году уже не спорить.',
  'Я тебя люблю, Софи. Всо, я первый :3'],next:'К снежному шару'}
};
function note(content){
  shut();stopHints();
  $('place').textContent=content.place;
  $('page-title').textContent=content.heading;
  paras($('message'),content.lines);
  $('sign').textContent=content.signature||'';
  $('next').textContent=content.next;
  letter.showModal();focus($('page'));letter.scrollTop=0;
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
 notice('Коснись огоньков на шаре, у чашек и на шарфе.');
}
function progress(){
 const msg=found.size?'Записки · '+found.size+' из 3':'Найти записки';
 $('reveal').querySelector('span').textContent=msg;
 $('clues').lastChild.textContent=msg;
}
for(const key of recalled('stars',Object.keys(notes))){
 found.add(key);secrets.querySelector('[data-key="'+key+'"]').classList.add('found');
}
progress();
for(const item of all('.spark'))item.onclick=()=>{
 const key=item.dataset.key;
 found.add(key);remember('stars',found);item.classList.add('found');progress();note(notes[key]);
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
let playing=0,wantsMusic=false,firstPlay=true,seekHold=false;
function musicState(){
 const on=wantsMusic&&!audio.paused;
 sound.setAttribute('aria-pressed',String(on));
 pressedLabel(sound,wantsMusic?'Музыка и громкость':'Включить музыку');
 songButtons.forEach((b,i)=>{
   const active=on&&playing===i;
   b.classList.toggle('chosen',playing===i);
   b.setAttribute('aria-pressed',String(active));
   label(b,(active?'Пауза, ':'Включить, ')+b.querySelector('span').firstChild.textContent);
 });
}
function playMusic(){
 wantsMusic=true;
 audio.play().catch(err=>{
  if(err.name==='AbortError'||document.hidden||!wantsMusic)return;
  wantsMusic=false;musicState();notice('Нажми на трек ещё раз, когда появится сеть.');
 });
 musicState();
}
function choose(idx){
 if(idx!==playing){
  playing=idx;audio.src='assets/'+tracks[idx]+'.mp3';
  $('seek').value=0;$('total').textContent=idx?'1:06':'1:12';
 }
 playMusic();
}
songButtons.forEach((b,i)=>b.onclick=()=>{
 if(playing===i&&!audio.paused){wantsMusic=false;audio.pause();musicState()}
 else choose(i);
});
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
sound.onclick=()=>{
 togglePanel(player,sound);
 if(firstPlay){firstPlay=false;playMusic()}
};
musicState();

const gallery=$('gallery');
$('closePhoto').onclick=()=>gallery.close();
gallery.addEventListener('click',e=>{if(e.target===gallery)gallery.close()});
function viewPhoto(greeting){
 $('keepsake').hidden=$('download').hidden=!greeting;
 $('largePhoto').hidden=greeting;
 $('underPhoto').textContent=greeting?'Можно скачать картинку или зажать её пальцем, чтобы сохранить.':$('caption').textContent;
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
 $('signed').textContent=n===5?'Твой Юлиан ♡':'';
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
let swipe;
$('spread').addEventListener('touchstart',e=>{
 swipe=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null
},{passive:true});
$('spread').addEventListener('touchend',e=>{
 if(!swipe||e.touches.length)return;
 const dx=e.changedTouches[0].clientX-swipe[0],dy=e.changedTouches[0].clientY-swipe[1];
 swipe=null;
 if(Math.abs(dx)>55&&Math.abs(dx)>1.7*Math.abs(dy))page(current+(dx<0?1:-1));
},{passive:true});
const points=[[70.8,21],[65.4,30.1],[76.6,30.2],[60.6,41],[70.6,40],[80.9,41.2],[57.2,52],[66.9,51.4],[76.4,52.5],[85.8,52.4],[62.1,63.8],[72.6,63.7]];
const ornaments=[],seen=recalled('tree',months.map((m,i)=>i));
let month=-1;
points.forEach(([x,y],i)=>{
 const b=btn(i+1,()=>showMonth(i));
 b.className='bauble';b.style.cssText='left:'+x+'%;top:'+y+'%;--delay:-'+i*.53+'s';
 label(b,months[i][0]);b.title=months[i][0];b.setAttribute('aria-pressed','false');
 $('branches').append(b);ornaments.push(b);
});
function showMonth(i){
 if(i>=0){seen.add(i);remember('tree',seen)}month=i;
 $('score').textContent=(i===-1?'2027':months[i][0])+'   ·   '+seen.size+' из 12';
 $('monthTitle').textContent=i===-1?'Двенадцать желаний':months[i][1];
 $('blessing').textContent=i===-1?'Хмъ… Двух желаний на целый год всё-таки маловато)) Повесил тебе на ёлку ещё двенадцать. Коснись любой игрушки, Софи. Цифра на ней — месяц. А на самой верхушке я кое-что спрятал.':months[i][2];
 replay($('monthText'));$('wishes').scrollTop=0;
 ornaments.forEach((b,j)=>{
  b.classList.toggle('lit',seen.has(j));
  b.setAttribute('aria-pressed',String(j===i));
  label(b,months[j][0]+(seen.has(j)?', открыто':''));
 });
 const complete=seen.size===12;
 $('further').textContent=complete?'Секрет на верхушке':i===-1?'Открыть январь':'Ещё пожелание';
 $('topstar').classList.toggle('bright',complete);
 if(complete){
   $('topstar').title='Открыть записку';$('topstar').tabIndex=0;label($('topstar'),'Записка на верхушке');
 }
}
$('topstar').onclick=()=>{if(seen.size===12)note(bonus);else notice('Зажги все двенадцать игрушек, чтобы открыть эту записку.')};
$('further').onclick=()=>{
 if(seen.size===12)return note(bonus);
 let n=(month+1)%12;
 while(seen.has(n))n=(n+1)%12;
 showMonth(n);
};
showMonth(seen.size?[...seen].pop():-1);

const gifts=[
 ['Погрей ладошки','Знаешь, чего мне сегодня особенно не хватает? Возможности сказать «Осторожно, горячо» и передать тебе кружку прямо в руки. А потом сесть рядышком и просто погреться вместе. Поправляйся скорее, моя хорошая.','Я бы сейчас согрел твои ладошки.'],
 ['Смотри, это к тебе','На экране маленький кусочек моего города. Я всё думал, как бы отправить тебе из Кокшетау что-нибудь, что можно оставить у себя. Теперь можешь сохранить эту открытку на телефон. Пусть я буду от тебя хотя бы в одном касании.','От Кокшетау до тебя — одно касание.'],
 ['Мой заместитель','Милая, у этого товарища сегодня очень ответственная работа. Пока я далеко, он обнимает тебя за меня. Инструкцию я ему выдал. Крепко, бережно и столько, сколько тебе захочется. По-моему, справится :3','Крепко-крепко обнимаю ~']
];
let gift=-1,postcardURL;
for(const el of all('[data-gift]')){
 el.setAttribute('aria-pressed','false');
 el.onclick=()=>{
  gift=Number(el.dataset.gift);
  for(const b of all('[data-gift]'))b.setAttribute('aria-pressed',String(Number(b.dataset.gift)===gift));
  $('giftTitle').textContent=gifts[gift][0];
  $('giftText').textContent=gifts[gift][1];
  replay($('greeting'));$('invitation').scrollTop=0;
 };
}
// The keepsake is rendered entirely on this phone.
$('save').onclick=async()=>{
 const c=document.createElement('canvas'),img=new Image(),b=$('save');
 b.disabled=true;b.textContent='Готовлю открытку…';
 const line=gift<0?'Я тебя очень люблю, милая ~':gifts[gift][2];
 try{
  img.src='assets/globe-tall.webp';
  await Promise.all([img.decode(),document.fonts.load('152px Hand','Софи'),document.fonts.load('94px Cormorant','С Новым годом'),document.fonts.load('32px Manrope','МОСКВА')]);
  c.width=img.naturalWidth;c.height=img.naturalHeight;
  const g=c.getContext('2d');g.drawImage(img,0,0);
  g.textAlign='center';g.fillStyle='#ffda9c';
  g.font='32px Manrope';g.fillText('✦      2 0 2 7      ✦',c.width/2,224);
  g.fillStyle='#fff3d9';g.font='94px Cormorant';g.fillText('С Новым годом,',c.width/2,355,c.width*.90);
  g.fillStyle='#ffda9c';g.font='152px Hand';g.fillText('Софи ♡',c.width/2,510);
  g.fillStyle='#fff3d9';g.font='50px Hand';g.fillText(line,c.width/2,615,c.width*.87);
  g.font='44px Hand';g.fillText('Твой Юлиан',c.width/2,685);
  g.font='26px Manrope';g.fillStyle='#ffdeaa';g.fillText('КОКШЕТАУ     ·     МОСКВА',c.width/2,1775);
  if(stage.dataset.mode!=='date')return;
  const png=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
  if(!png)throw Error('PNG');
  if(postcardURL)URL.revokeObjectURL(postcardURL);
  postcardURL=URL.createObjectURL(png);
  $('keepsake').src=$('download').href=postcardURL;
  viewPhoto(true);
 }catch{notice('Открытка пока не загрузилась. Попробуй ещё раз.')}
 finally{b.textContent='Сохранить открытку';b.disabled=false}
};
const opened=recalled('post',keepsakes.map((m,i)=>i));
keepsakes.forEach(([when,heading,...lines],index)=>{
 const b=btn('',()=>{
  b.classList.add('unsealed');opened.add(index);remember('post',opened);
  note({place:'Письмо '+pad(index+1)+' / 05',heading,lines,signature:'Твой Юлиан ♡',next:'К письмам'});
 });
 if(opened.has(index))b.classList.add('unsealed');
 const envelope=document.createElement('span');envelope.className='env';envelope.setAttribute('aria-hidden','true');
 const seal=document.createElement('i');seal.textContent='♡';envelope.append(seal);
 b.append(envelope,document.createTextNode(when));
 b.style.setProperty('--angle',[-6,3,-2,5,-4][index]+'deg');
 b.style.setProperty('--delay',index*.07+'s');
 $('envelopes').append(b);
});
function go(dest){
 shut();stopHints();clearSky();finishAfter=0;
 $('notice').classList.remove('on');$('sparkHint').hidden=true;
 stage.dataset.mode=dest;
 const home=dest==='home';
 welcome.hidden=secrets.hidden=$('routebar').hidden=!home;
 for(const item of all('.scene,#wish'))item.hidden=item.id!==dest;
 for(const b of all('#chapters [data-go]')){
   if(b.dataset.go===dest)b.setAttribute('aria-current','page');
   else b.removeAttribute('aria-current');
 }
 if(dest==='book')page(0);
 if(dest==='wish'){
  document.querySelector('.wishPanel').hidden=false;$('end').hidden=true;
  focus($('launch'));
 }
 if(home)focus($('open'));
 else if(dest!=='book'&&dest!=='wish'){
   $(dest).scrollTop=0;
   focus($(dest).querySelector('h2:not([hidden] h2)'));
 }
 if(still)paint(0);else beginFrame();
}
for(const el of all('[data-go]'))el.onclick=()=>go(el.dataset.go);
menu.querySelector('[data-go="home"]').setAttribute('aria-current','page');
window.addEventListener('keydown',e=>{
 if(letter.open||gallery.open||e.isComposing)return;
 if(e.key==='Escape'){
  if(!menu.hidden||!player.hidden){focus(menu.hidden?sound:$('menu'));shut()}
  else if(stage.dataset.mode!=='home')go('home');
 }else if(stage.dataset.mode==='book'&&menu.hidden&&player.hidden&&e.target.tagName!=='INPUT'){
  if(e.key==='ArrowRight')page(current+1);
  if(e.key==='ArrowLeft')page(current-1);
 }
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
  $('end').hidden=false;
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
    clearTimeout(clockJob);audio.pause();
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
