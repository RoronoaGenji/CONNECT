import { useMemo, useState } from 'react';
import {
  AudioLines, BookOpen, Camera, Check, ChevronRight, CircleHelp, Contrast,
  Gamepad2, Hand, House, Languages, Menu, Mic, Moon, Settings, Sparkles,
  Sun, Volume2, X
} from 'lucide-react';

type Page = 'home' | 'communication' | 'learn' | 'game' | 'board' | 'settings' | 'about';
type Theme = 'dark' | 'light' | 'midnight';
type Quiz = { prompt: string; answers: string[]; correct: number; note: string };

const quizQuestions: Quiz[] = [
  { prompt: 'Энэ хэсэгт баталгаажсан дохионы зураг байрлана.', answers: ['Сайн байна уу', 'Баярлалаа', 'Уучлаарай', 'Баяртай'], correct: 0, note: 'Энэ бол тоглоомын жишээ асуулт. Бодит дохионы зураг, зөв хариултыг Монгол дохионы хэлний мэргэжилтнээр баталгаажуулж оруулна.' },
  { prompt: 'Энд хоёр дахь баталгаажсан дохионы зураг байрлана.', answers: ['Туслаач', 'Баярлалаа', 'Тийм', 'Үгүй'], correct: 1, note: 'Жишээ асуулт. Дохионы зураг болон тайлбарыг мэргэжлийн эх сурвалжаар шалгасны дараа ашиглана.' },
  { prompt: 'Энд гурав дахь баталгаажсан дохионы зураг байрлана.', answers: ['Уучлаарай', 'Сайн байна уу', 'Туслаач', 'Баяртай'], correct: 2, note: 'Жишээ асуулт. Одоогоор энэ карт нь бодит дохиог заахгүй.' }
];

const navItems: { id: Page; label: string; icon: React.ElementType }[] = [
  { id: 'home', label: 'Нүүр', icon: House },
  { id: 'communication', label: 'Харилцаа', icon: AudioLines },
  { id: 'learn', label: 'Дохионы хэл', icon: Hand },
  { id: 'game', label: 'Мини тоглоом', icon: Gamepad2 },
  { id: 'board', label: 'Харилцааны самбар', icon: Languages },
  { id: 'settings', label: 'Тохиргоо', icon: Settings }
];

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [theme, setTheme] = useState<Theme>('dark');
  const [fontSize, setFontSize] = useState(100);
  const [highContrast, setHighContrast] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [text, setText] = useState('');
  const [heard, setHeard] = useState('');
  const [listening, setListening] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [phrase, setPhrase] = useState('Сайн байна уу!');
  const [customPhrase, setCustomPhrase] = useState('');

  const currentQuiz = quizQuestions[quizIndex % quizQuestions.length];
  const SpeechRecognition = useMemo(() => {
    return (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  }, []);

  const speak = (value: string) => {
    if (!value.trim()) return;
    if (!('speechSynthesis' in window)) {
      alert('Таны хөтөч текстийг дуугаар унших боломжийг дэмжихгүй байна.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(value);
    utterance.lang = 'mn-MN';
    window.speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    if (!SpeechRecognition) {
      alert('Энэ хөтөч яриа таних боломжийг дэмжихгүй байна. Chrome зэрэг дэмждэг хөтөчөөр туршаарай.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'mn-MN';
    recognition.interimResults = true;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.onresult = (event: any) => {
      let result = '';
      for (let i = event.resultIndex; i < event.results.length; i++) result += event.results[i][0].transcript;
      setHeard(result);
    };
    recognition.start();
  };

  const chooseAnswer = (index: number) => {
    if (answered) return;
    setChoice(index);
    setAnswered(true);
    if (index === currentQuiz.correct) setScore(s => s + 1);
  };

  const nextQuestion = () => {
    setQuizIndex(i => i + 1);
    setChoice(null);
    setAnswered(false);
  };

  const startGameOver = () => {
    setQuizIndex(0); setChoice(null); setAnswered(false); setScore(0);
  };

  const go = (id: Page) => { setPage(id); setMenuOpen(false); };

  return (
    <div className={`app theme-${theme} ${highContrast ? 'high-contrast' : ''}`} style={{ fontSize: `${fontSize}%` }}>
      <aside className={`sidebar ${menuOpen ? 'show' : ''}`}>
        <div className="brand"><div className="brand-mark"><Hand size={23}/></div><div><b>CONNECT</b><small>ХАРИЛЦААНД ХЯЗГААР ҮГҮЙ</small></div></div>
        <div className="nav-caption">ҮНДСЭН ЦЭС</div>
        <nav>
          {navItems.map(item => {
            const Icon = item.icon;
            return <button key={item.id} className={`nav-link ${page === item.id ? 'active' : ''}`} onClick={() => go(item.id)}>
              <Icon size={19}/><span>{item.label}</span>{page === item.id && <span className="active-dot"/>}
            </button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><Sparkles size={18}/><b>Хүн бүрт ойлголцох боломж.</b><p>Харилцааны саадыг хамтдаа багасгая.</p></div>
          <button className="nav-link" onClick={() => go('about')}><CircleHelp size={19}/> Бидний тухай</button>
          <div className="sidebar-foot">© 2026 CONNECT · Сургалтын төсөл</div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="icon-button mobile-menu" aria-label="Цэс нээх" onClick={() => setMenuOpen(!menuOpen)}><Menu/></button>
          <div className="breadcrumb">CONNECT <ChevronRight size={14}/> <span>{navItems.find(n => n.id === page)?.label || 'Бидний тухай'}</span></div>
          <div className="top-actions">
            <span className="language-pill"><Languages size={15}/> Монгол</span>
            <button className="icon-button" aria-label="Гадаад төрх солих" onClick={() => setTheme(t => t === 'dark' ? 'light' : t === 'light' ? 'midnight' : 'dark')}>{theme === 'light' ? <Sun/> : <Moon/>}</button>
            <button className="avatar" onClick={() => go('settings')} aria-label="Тохиргоо">Х</button>
          </div>
        </header>

        {page === 'home' && <section className="content">
          <div className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><span className="pulse"/> ХҮРТЭЭМЖТЭЙ ХАРИЛЦААНЫ ПЛАТФОРМ</div>
              <h1>Харилцаанд<br/><em>хязгаар үгүй.</em></h1>
              <p>Сонсголын болон хэл ярианы бэрхшээлтэй хүмүүсийн харилцааг илүү ойлгомжтой, хүртээмжтэй болгоход тусална.</p>
              <div className="hero-buttons"><button className="primary-button" onClick={() => go('communication')}>Харилцааг эхлүүлэх <ChevronRight size={17}/></button><button className="secondary-button" onClick={() => go('learn')}>Дохионы хэл сурах</button></div>
              <div className="hero-note"><span className="note-icon"><Check size={14}/></span> Харааны мэдээлэлд суурилсан, өөрчлөх боломжтой орчин</div>
            </div>
            <div className="hero-art" aria-label="Харилцааны дүрслэл">
              <div className="orbit orbit-one"/><div className="orbit orbit-two"/>
              <div className="art-center"><Hand size={76} strokeWidth={1.15}/><span>CONNECT</span></div>
              <div className="float-card card-a"><Volume2 size={19}/><span>Текст → Яриа</span></div>
              <div className="float-card card-b"><Mic size={19}/><span>Яриа → Текст</span></div>
              <div className="float-card card-c"><Hand size={19}/><span>Дохионы хэл</span></div>
              <div className="spark spark-a">✦</div><div className="spark spark-b">✧</div>
            </div>
          </div>

          <div className="section-heading"><div><div className="eyebrow">ТАНД ТУСЛАХ ХЭРЭГСЛҮҮД</div><h2>Юу хийхийг хүсэж байна вэ?</h2></div><span className="section-sub">Нэг товшилтоор эхлүүлээрэй</span></div>
          <div className="feature-grid">
            <Feature icon={<AudioLines/>} title="Яриаг текст болгох" desc="Яриаг таньж, дэлгэц дээр бичвэрээр харуулах." tag="ХАРИЛЦАА" onClick={() => go('communication')}/>
            <Feature icon={<Volume2/>} title="Текстийг яриа болгох" desc="Бичсэн мессежийг дуугаар уншуулах." tag="ХАРИЛЦАА" onClick={() => go('communication')}/>
            <Feature icon={<Hand/>} title="Дохионы хэл сурах" desc="Монгол дохионы хэлний хичээл, жишээтэй танилцах." tag="СУРАЛЦАХ" onClick={() => go('learn')}/>
            <Feature icon={<Gamepad2/>} title="Дохиог таагаарай" desc="Зураг харж, дохионы утгыг таан тоглох." tag="ТОГЛООМ" onClick={() => go('game')}/>
          </div>
          <div className="bottom-banner"><div className="banner-icon"><Contrast/></div><div><b>Өөрт тохирсон байдлаар ашиглаарай</b><p>Өнгөний горим, үсгийн хэмжээг тохиргооноос өөрчилж болно.</p></div><button className="text-button" onClick={() => go('settings')}>Тохируулах <ChevronRight size={16}/></button></div>
        </section>}

        {page === 'communication' && <section className="content">
          <PageIntro eyebrow="ХАРИЛЦААНЫ ХЭРЭГСЭЛ" title="Ойлголцоход тусалъя" desc="Яриаг текст болгон харуулах эсвэл бичсэн мессежийг дуугаар уншуулаарай."/>
          <div className="two-col">
            <div className="panel"><div className="panel-title"><div className="panel-icon"><Mic/></div><div><h3>Яриаг текст болгох</h3><p>Микрофоноор ярьсан үгийг бичвэрээр харуулна.</p></div></div>
              <div className="transcript-box">{heard || 'Таны танигдсан яриа энд харагдана...'}</div>
              <button className="primary-button full" onClick={startListening}><Mic size={17}/>{listening ? 'Сонсож байна…' : 'Микрофон эхлүүлэх'}</button>
              <p className="microcopy">Микрофон ашиглах зөвшөөрөл асууж магадгүй. Монгол хэлний яриа таних дэмжлэг хөтөчөөс хамаарна.</p>
            </div>
            <div className="panel"><div className="panel-title"><div className="panel-icon"><Volume2/></div><div><h3>Текстийг яриа болгох</h3><p>Мессежээ бичээд дуугаар уншуулаарай.</p></div></div>
              <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Энд мессежээ бичнэ үү…" rows={5}/>
              <button className="primary-button full" onClick={() => speak(text)}><Volume2 size={17}/> Уншуулах</button>
              <p className="microcopy">Монгол хэлний дуу хоолой төхөөрөмж болон хөтөч дээр байгаа эсэхээс хамаарна.</p>
            </div>
          </div>
        </section>}

        {page === 'learn' && <section className="content">
          <PageIntro eyebrow="СУРАЛЦАХ" title="Монгол дохионы хэл" desc="Өдөр тутмын харилцаанд хэрэгтэй дохиог үе шаттай сурах хэсэг."/>
          <div className="notice"><CircleHelp size={19}/><div><b>Агуулгын тухай</b><p>Энд бодит Монгол дохионы хэлний зураг, видео болон тайлбарыг мэргэжлийн эх сурвалжаар баталгаажуулсны дараа нэмнэ. Бусад орны дохионы хэлийг Монгол дохионы хэл гэж орлуулахгүй.</p></div></div>
          <div className="lesson-grid">
            {['Мэндчилгээ','Өдөр тутмын үгс','Тусламж хүсэх','Хүмүүс ба гэр бүл'].map((name,i)=><button className="lesson-card" key={name} onClick={() => go('game')}><div className="lesson-number">0{i+1}</div><div className="lesson-visual"><Hand size={38}/></div><h3>{name}</h3><p>Зураг, тайлбар болон дасгал</p><span className="text-button">Хичээл үзэх <ChevronRight size={15}/></span></button>)}
          </div>
        </section>}

        {page === 'game' && <section className="content">
          <PageIntro eyebrow="СУРАЛЦАХ ТОГЛООМ" title="Дохиог таагаарай!" desc="Дохионы зургийг хараад зөв утгыг сонгоорой. Зөв хариулт бүр оноо нэмнэ."/>
          <div className="game-layout">
            <div className="panel game-panel">
              <div className="game-top"><span className="game-label"><Gamepad2 size={16}/> ДОХИОНЫ ТААВАР</span><span className="score-pill">Оноо: <b>{score}</b></span></div>
              <div className="progress-track"><div style={{width: `${((quizIndex % quizQuestions.length)+1)/quizQuestions.length*100}%`}}/></div>
              <div className="question-count">АСУУЛТ {quizIndex + 1}</div>
              <div className="sign-placeholder"><div className="placeholder-hand"><Hand size={65}/></div><b>{currentQuiz.prompt}</b><small>Баталгаажсан дохионы зураг оруулах хэсэг</small></div>
              <h3 className="question-title">Энэ дохио ямар утгатай вэ?</h3>
              <div className="answer-grid">{currentQuiz.answers.map((a,i)=><button key={a} className={`answer ${choice===i?'selected':''} ${answered&&i===currentQuiz.correct?'correct':''} ${answered&&choice===i&&i!==currentQuiz.correct?'incorrect':''}`} onClick={() => chooseAnswer(i)} disabled={answered}><span>{String.fromCharCode(65+i)}</span>{a}{answered&&i===currentQuiz.correct&&<Check size={17}/>}</button>)}</div>
              {answered && <div className="feedback"><b>{choice === currentQuiz.correct ? 'Зөв хариуллаа!' : 'Дараагийн удаа хичээгээрэй!'}</b><p>{currentQuiz.note}</p><button className="primary-button" onClick={nextQuestion}>Дараагийн асуулт <ChevronRight size={16}/></button></div>}
              {!answered && <p className="microcopy centered">Нэг хариулт сонгоод шалгах боломжтой.</p>}
            </div>
            <aside className="panel game-info"><div className="panel-icon"><Sparkles/></div><h3>Тоглоомын дүрэм</h3><ul><li>Зургийг анхааралтай ажиглаарай.</li><li>Дөрвөн хариултаас нэгийг сонгоно.</li><li>Зөв хариулт бүр 1 оноо.</li><li>Дараагийн асуултаар үргэлжлүүлнэ.</li></ul><div className="score-total"><small>ТАНЫ ОНОО</small><strong>{score}</strong></div><button className="secondary-button full" onClick={startGameOver}>Дахин эхлүүлэх</button></aside>
          </div>
        </section>}

        {page === 'board' && <section className="content">
          <PageIntro eyebrow="ХАРИЛЦААНЫ САМБАР" title="Хурдан илэрхийлье" desc="Бэлэн өгүүлбэр сонгох эсвэл өөрийн мессежийг бичиж дуугаар уншуулаарай."/>
          <div className="phrase-grid">{[['👋','Сайн байна уу!'],['🙏','Баярлалаа.'],['🆘','Надад туслаач.'],['⏳','Түр хүлээнэ үү.'],['❓','Би ойлгосонгүй.'],['💧','Надад ус хэрэгтэй.'],['🏥','Эмнэлэг хэрэгтэй.'],['👍','Тийм.'],['👎','Үгүй.']].map(([emoji,label])=><button key={label} className={`phrase-card ${phrase===label?'chosen':''}`} onClick={() => setPhrase(label)}><span>{emoji}</span><b>{label}</b></button>)}</div>
          <div className="panel selected-phrase"><div><small>СОНГОСОН ӨГҮҮЛБЭР</small><h3>{phrase}</h3></div><button className="primary-button" onClick={() => speak(phrase)}><Volume2 size={17}/> Дуугаар уншуулах</button></div>
          <div className="panel custom-message"><h3>Өөрийн мессеж бичих</h3><div className="inline-form"><input value={customPhrase} onChange={e => setCustomPhrase(e.target.value)} placeholder="Мессежээ энд бичнэ үү…"/><button className="secondary-button" onClick={() => {if(customPhrase.trim()) {setPhrase(customPhrase); setCustomPhrase('');}}}>Сонгох</button></div></div>
        </section>}

        {page === 'settings' && <section className="content">
          <PageIntro eyebrow="ХУВИЙН ТОХИРГОО" title="Өөртөө тохируулъя" desc="CONNECT-ийн харагдах байдал, уншихад тохиромжтой байдлыг өөрчилнө үү."/>
          <div className="settings-layout">
            <div className="panel settings-panel"><h3>Өнгөний горим</h3><p>Нүдэнд эвтэйхэн өнгөний сонголтоо хийнэ үү.</p><div className="theme-options">
              <button className={`theme-choice dark-choice ${theme==='dark'?'picked':''}`} onClick={() => setTheme('dark')}><span/>Харанхуй хөх {theme==='dark'&&<Check size={16}/>}</button>
              <button className={`theme-choice light-choice ${theme==='light'?'picked':''}`} onClick={() => setTheme('light')}><span/>Цайвар {theme==='light'&&<Check size={16}/>}</button>
              <button className={`theme-choice midnight-choice ${theme==='midnight'?'picked':''}`} onClick={() => setTheme('midnight')}><span/>Гүн хөх {theme==='midnight'&&<Check size={16}/>}</button>
            </div></div>
            <div className="panel settings-panel"><h3>Үсгийн хэмжээ</h3><p>Текстийг өөрт тохирсон хэмжээнд тохируулна.</p><div className="font-control"><button className="secondary-button" onClick={() => setFontSize(v => Math.max(85,v-5))}>A−</button><strong>{fontSize}%</strong><button className="secondary-button" onClick={() => setFontSize(v => Math.min(130,v+5))}>A+</button></div><input className="range" type="range" min="85" max="130" step="5" value={fontSize} onChange={e => setFontSize(Number(e.target.value))}/></div>
            <div className="panel settings-panel"><div className="setting-row"><div><h3>Өндөр ялгарал</h3><p>Текст болон дэвсгэрийн ялгааг нэмэгдүүлнэ.</p></div><button className={`toggle ${highContrast?'on':''}`} role="switch" aria-checked={highContrast} onClick={() => setHighContrast(v=>!v)}><span/></button></div></div>
            <div className="panel settings-panel"><h3>Тохиргооны тухай</h3><p>Эдгээр сонголт энэ хөтчийн одоогийн хуудсанд үйлчилнэ. Эхний хувилбарт тохиргоо серверт хадгалагдахгүй.</p></div>
          </div>
        </section>}

        {page === 'about' && <section className="content"><PageIntro eyebrow="БИДНИЙ ТУХАЙ" title="Ойлголцлыг хүн бүрт" desc="CONNECT бол сонсголын болон хэл ярианы бэрхшээлтэй хүмүүсийн өдөр тутмын харилцааг дэмжих зорилготой сургалтын веб төслийн загвар юм."/><div className="panel"><h3>Бидний зорилго</h3><p>Харилцааны олон хэлбэрийг хүндэтгэж, мэдээлэл авах болон өөрийгөө илэрхийлэхэд илүү хүртээмжтэй орчин бүрдүүлэх.</p><div className="notice"><CircleHelp/><div><b>Хариуцлагатай хэрэглээ</b><p>Энэ хувилбар нь танилцуулга, прототип болон ажиллах үндсэн жишээнүүдийг агуулна. Монгол дохионы хэлний бодит орчуулга, камерын дохио таних чадварыг баталгаатай сургалтын өгөгдөл, мэргэжлийн оролцоогүйгээр бүрэн ажилладаг гэж үзэж болохгүй.</p></div></div></div></section>}

        <footer className="footer"><span>CONNECT © 2026</span><span>Хүн бүрт ойлголцох боломж.</span><button onClick={() => go('settings')}>Хүртээмжийн тохиргоо</button></footer>
      </main>
    </div>
  );
}

function Feature({icon,title,desc,tag,onClick}:{icon:React.ReactNode;title:string;desc:string;tag:string;onClick:()=>void}) {
  return <button className="feature-card" onClick={onClick}><div className="feature-top"><div className="feature-icon">{icon}</div><span>{tag}</span></div><h3>{title}</h3><p>{desc}</p><div className="feature-link">Нээх <ChevronRight size={16}/></div></button>;
}
function PageIntro({eyebrow,title,desc}:{eyebrow:string;title:string;desc:string}) {
  return <div className="page-intro"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>;
}
