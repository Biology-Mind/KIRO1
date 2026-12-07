import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowDownLeft, ArrowLeft, ArrowLeftRight, ArrowUpRight, Award,
  Banknote, BriefcaseBusiness, Building2, CalendarDays, CarFront, Check,
  ChevronLeft, CircleDollarSign, Clock3, Compass, CreditCard, Crown, Gem,
  GraduationCap, Heart, Home, House, Landmark, MapPin, Menu, Moon, MoreHorizontal,
  Package, PawPrint, ShieldCheck, Sparkles, Star, Store, Sun,
  TrendingUp, UserRound, Users, Wallet, X, Zap,
} from 'lucide-react'

type Page = 'home' | 'city' | 'bank' | 'career' | 'social' | 'assets' | 'profile'
type Gender = 'male' | 'female'
type OnboardingData = { name: string; gender: Gender; age: string; city: string; personality: string }
type Character = {
  name: string
  gender: Gender
  age: number
  city: string
  personality: string
  level: number
  xp: number
  health: number
  energy: number
  mood: number
  cash: number
  bank: number
  job: string
  salary: number
  home: string
  vehicle: string
  relationship: string
  joinedAt: number
}
type StoryEvent = {
  title: string
  category: string
  description: string
  choices: { label: string; detail: string; cash?: number; energy?: number; mood?: number; xp?: number; health?: number }[]
}

const STORAGE_KEY = 'kiro_life_demo_v1'
const fmt = (value: number) => new Intl.NumberFormat('en-US').format(Math.max(0, Math.round(value)))
const navItems: { id: Page; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'city', label: 'المدينة', icon: Compass },
  { id: 'bank', label: 'البنك', icon: Landmark },
  { id: 'career', label: 'الوظائف', icon: BriefcaseBusiness },
  { id: 'social', label: 'العلاقات', icon: Users },
  { id: 'assets', label: 'ممتلكاتي', icon: Building2 },
]
const jobs = [
  { name: 'موظف استقبال', field: 'الخدمات', salary: 380, level: 'مبتدئ', icon: BriefcaseBusiness, description: 'ابدأ حياتك المهنية واكتسب خبرة يومية.' },
  { name: 'مساعد محاسب', field: 'المال والأعمال', salary: 520, level: 'مبتدئ', icon: CircleDollarSign, description: 'تعامل مع الأرقام وساعد فريق الحسابات.' },
  { name: 'مصمم جرافيك', field: 'الإبداع', salary: 650, level: 'متوسط', icon: Gem, description: 'حوّل أفكار العملاء إلى تصميمات مميزة.' },
  { name: 'مهندس مدني', field: 'الهندسة', salary: 900, level: 'متخصص', icon: Building2, description: 'شارك في بناء وتطوير المدينة.' },
  { name: 'طبيب امتياز', field: 'الصحة', salary: 850, level: 'متخصص', icon: Heart, description: 'ساعد في رعاية سكان المدينة.' },
  { name: 'رائد أعمال', field: 'إدارة الأعمال', salary: 1100, level: 'متقدم', icon: TrendingUp, description: 'ابنِ مشروعك ووسّع أعمالك.' },
]
const cityPlaces = [
  { title: 'الحي التجاري', description: 'شركات، مكاتب، وبنوك', icon: Building2, tint: 'mint', status: 'نشط طوال اليوم', event: 'work' },
  { title: 'وسط البلد', description: 'متاجر ومطاعم ومقاهٍ', icon: Store, tint: 'orange', status: 'حركة مستمرة', event: 'street' },
  { title: 'الحي السكني', description: 'بيوت وجيران وحدائق', icon: House, tint: 'blue', status: 'منطقة هادئة', event: 'neighbor' },
  { title: 'الجامعة', description: 'تعليم ومهارات وفرص', icon: GraduationCap, tint: 'purple', status: 'الفصل الدراسي', event: 'study' },
  { title: 'المستشفى', description: 'رعاية صحية وعيادات', icon: Heart, tint: 'pink', status: 'طوارئ 24 ساعة', event: 'health' },
  { title: 'الممشى', description: 'رياضة وترفيه ولقاءات', icon: PawPrint, tint: 'green', status: 'مفتوح للجميع', event: 'park' },
]
const events: Record<string, StoryEvent> = {
  work: { title: 'فرصة في الحي التجاري', category: 'فرصة مهنية', description: 'لاحظت شركة قريبة إنك بتدور على فرصة. مسؤول الموارد البشرية عرض عليك مقابلة سريعة.', choices: [
    { label: 'أدخل المقابلة', detail: 'استثمر وقتك في فرصة جديدة.', xp: 35, mood: 4, energy: -8 },
    { label: 'أطلب تفاصيل أكثر', detail: 'اعرف الشروط قبل ما تقرر.', xp: 15, mood: 2 },
    { label: 'أكمل جولتي', detail: 'مش كل فرصة لازم تكون مناسبة.', mood: 1 },
  ] },
  street: { title: 'موقف في وسط البلد', category: 'قرار يومي', description: 'قابلت صاحب محل صغير بيبيع منتجات محلية. عرض عليك تساعده في ترتيب المعروضات مقابل مبلغ بسيط.', choices: [
    { label: 'أساعده لمدة ساعة', detail: 'دخل إضافي وخبرة بسيطة.', cash: 120, energy: -10, mood: 3, xp: 15 },
    { label: 'أشتري منه منتجًا', detail: 'ادعم مشروعًا محليًا.', cash: -80, mood: 5, xp: 8 },
    { label: 'أعتذر وأكمل', detail: 'احتفظ بوقتك وطاقتك.', mood: 1 },
  ] },
  neighbor: { title: 'جار جديد', category: 'علاقات اجتماعية', description: 'انتقلت عائلة جديدة إلى الشارع. أحد أفرادها سلّم عليك وبدأ حوارًا لطيفًا.', choices: [
    { label: 'أرحّب بيهم', detail: 'العلاقات الطيبة بتبدأ بخطوة.', mood: 8, xp: 20 },
    { label: 'أعرض المساعدة', detail: 'ساعدهم في التعرف على المنطقة.', mood: 10, xp: 30, energy: -5 },
    { label: 'أكتفي بالتحية', detail: 'تفاعل بسيط ومحترم.', mood: 3, xp: 5 },
  ] },
  study: { title: 'ورشة مهارات مجانية', category: 'تطوير الذات', description: 'الجامعة بتنظم ورشة قصيرة عن مهارات التواصل وإدارة الوقت. عندك فرصة تحضرها.', choices: [
    { label: 'أحضر الورشة', detail: 'اكتسب خبرة تساعدك في شغلك.', energy: -12, xp: 45, mood: 3 },
    { label: 'أسجل لوقت لاحق', detail: 'احتفظ بالفرصة ليوم أنسب.', xp: 10 },
    { label: 'أستكشف الجامعة', detail: 'تعرف على المكان والأنشطة.', xp: 12, mood: 2, energy: -3 },
  ] },
  health: { title: 'فحص صحي سريع', category: 'الصحة', description: 'فيه حملة توعية وفحص أساسي مجاني النهارده. تقدر تطمّن على حالتك.', choices: [
    { label: 'أعمل الفحص', detail: 'اهتم بصحتك قبل أي حاجة.', health: 5, mood: 4, xp: 12 },
    { label: 'أحجز موعدًا', detail: 'نظّم وقتك لزيارة لاحقة.', xp: 6 },
    { label: 'أكمل يومي', detail: 'ترجع في وقت مناسب.', mood: -1 },
  ] },
  park: { title: 'ساعة في الممشى', category: 'وقت لنفسك', description: 'الجو لطيف والممشى هادي. قدامك فرصة تتحرك شوية وتفصل من ضغط اليوم.', choices: [
    { label: 'أتمشى وأتمرّن', detail: 'نشاط بسيط يحسّن طاقتك المعنوية.', energy: -6, health: 5, mood: 12, xp: 15 },
    { label: 'أقعد وأرتاح', detail: 'استراحة هادية بعيد عن الزحمة.', energy: 12, mood: 8 },
    { label: 'أتعرف على ناس', detail: 'ابدأ محادثة اجتماعية جديدة.', mood: 7, xp: 20 },
  ] },
  daily: { title: 'قرار اليوم', category: 'حدث عشوائي', description: 'صديقك اقترح تخرجوا سوا بعد يوم طويل. عندك شغل بكرة، لكن محتاج تغيّر جو.', choices: [
    { label: 'أخرج معاه', detail: 'وقت اجتماعي يرفع معنوياتك.', cash: -100, mood: 12, energy: -8, xp: 10 },
    { label: 'أقترح خروجة بسيطة', detail: 'توازن بين الترفيه والمصاريف.', cash: -35, mood: 8, xp: 12 },
    { label: 'أعتذر وأرتاح', detail: 'النوم بدري ممكن يكون أفضل.', energy: 15, mood: 2, xp: 5 },
  ] },
}

function loadCharacter(): Character | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) as Character : null
  } catch { return null }
}

function App() {
  const [player, setPlayer] = useState<Character | null>(() => loadCharacter())
  const [page, setPage] = useState<Page>('home')
  const [toast, setToast] = useState('')
  const [activeEvent, setActiveEvent] = useState<StoryEvent | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [moneyAmount, setMoneyAmount] = useState('500')
  const [bankAction, setBankAction] = useState<'deposit' | 'withdraw'>('deposit')
  const [onboarding, setOnboarding] = useState({ name: '', gender: 'male' as Gender, age: '18', city: 'القاهرة الجديدة', personality: 'طموح' })
  const [showReset, setShowReset] = useState(false)

  useEffect(() => {
    const tg = window.Telegram?.WebApp
    tg?.ready()
    tg?.expand()
    tg?.setHeaderColor?.('#0a1420')
    tg?.setBackgroundColor?.('#0a1420')
    if (tg?.initDataUnsafe?.user?.first_name) {
      setOnboarding((old) => ({ ...old, name: old.name || tg.initDataUnsafe?.user?.first_name || '' }))
    }
  }, [])

  useEffect(() => {
    if (player) localStorage.setItem(STORAGE_KEY, JSON.stringify(player))
  }, [player])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const greeting = useMemo(() => {
    const hour = new Date().getHours()
    if (hour < 12) return 'صباح الخير'
    if (hour < 18) return 'مساء النور'
    return 'مساء الخير'
  }, [])

  const notify = (message: string) => {
    setToast(message)
    window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success')
  }

  const changePlayer = (patch: Partial<Character>) => setPlayer((old) => old ? { ...old, ...patch } : old)

  const startLife = () => {
    const age = Math.max(18, Math.min(80, Number(onboarding.age) || 18))
    const name = onboarding.name.trim().slice(0, 24) || (onboarding.gender === 'male' ? 'مواطن جديد' : 'مواطنة جديدة')
    setPlayer({
      name, gender: onboarding.gender, age, city: onboarding.city, personality: onboarding.personality,
      level: 1, xp: 0, health: 100, energy: 88, mood: 82, cash: 1500, bank: 5000,
      job: 'باحث عن فرصة', salary: 0, home: 'سكن مؤقت', vehicle: 'لا يوجد', relationship: onboarding.gender === 'female' ? 'عزباء' : 'أعزب', joinedAt: Date.now(),
    })
    setPage('home')
    notify('أهلًا بيك في Kiro Life. رحلتك بدأت!')
  }

  const performBankAction = () => {
    if (!player) return
    const amount = Math.floor(Number(moneyAmount))
    if (!Number.isFinite(amount) || amount <= 0) return notify('اكتب مبلغ صحيح الأول.')
    if (bankAction === 'deposit') {
      if (amount > player.cash) return notify('رصيد المحفظة مش كفاية.')
      changePlayer({ cash: player.cash - amount, bank: player.bank + amount })
      notify(`تم إيداع ${fmt(amount)} ج.م في حسابك.`)
    } else {
      if (amount > player.bank) return notify('رصيد البنك مش كفاية.')
      changePlayer({ cash: player.cash + amount, bank: player.bank - amount })
      notify(`تم سحب ${fmt(amount)} ج.م للمحفظة.`)
    }
  }

  const workShift = () => {
    if (!player) return
    if (!player.job || player.job === 'باحث عن فرصة') return notify('اختار وظيفة الأول من صفحة الوظائف.')
    if (player.energy < 20) return notify('طاقتك قليلة. نام أو ارتاح قبل الشغل.')
    const earned = Math.max(1, Math.round(player.salary / 22))
    const xp = 35
    const totalXp = player.xp + xp
    const levelUp = totalXp >= player.level * 100
    changePlayer({ cash: player.cash + earned, energy: Math.max(0, player.energy - 20), xp: levelUp ? totalXp - player.level * 100 : totalXp, level: levelUp ? player.level + 1 : player.level, mood: Math.max(0, player.mood - 3) })
    notify(`خلصت ورديتك وكسبت ${fmt(earned)} ج.م${levelUp ? ' — مبروك، ارتقيت للمستوى التالي!' : ''}`)
  }

  const rest = () => {
    if (!player) return
    changePlayer({ energy: Math.min(100, player.energy + 28), mood: Math.min(100, player.mood + 4) })
    notify('أخدت وقت للراحة. طاقتك اتحسنت.')
  }

  const chooseEvent = (choice: StoryEvent['choices'][number]) => {
    if (!player) return
    const nextCash = player.cash + (choice.cash || 0)
    if (nextCash < 0) return notify('رصيدك النقدي مش كفاية للاختيار ده.')
    const nextXp = player.xp + (choice.xp || 0)
    const levelUp = nextXp >= player.level * 100
    setPlayer({
      ...player,
      cash: nextCash,
      energy: Math.max(0, Math.min(100, player.energy + (choice.energy || 0))),
      mood: Math.max(0, Math.min(100, player.mood + (choice.mood || 0))),
      health: Math.max(0, Math.min(100, player.health + (choice.health || 0))),
      xp: levelUp ? nextXp - player.level * 100 : nextXp,
      level: levelUp ? player.level + 1 : player.level,
    })
    setActiveEvent(null)
    notify('قرارك اتسجل. كل اختيار بيضيف تفصيلة لقصتك.')
  }

  const purchase = (kind: 'home' | 'vehicle') => {
    if (!player) return
    if (kind === 'home') {
      const price = 24000
      if (player.bank < price) return notify('محتاج رصيد بنكي أكبر لشراء الشقة دي.')
      changePlayer({ bank: player.bank - price, home: 'شقة استوديو في الحي السكني' })
      notify('مبروك! بقيت مالك شقة جديدة.')
    } else {
      const price = 18000
      if (player.bank < price) return notify('رصيدك البنكي مش كفاية لشراء العربية.')
      changePlayer({ bank: player.bank - price, vehicle: 'سيارة City Compact' })
      notify('مبروك! العربية بقت ملكك.')
    }
  }

  const applyJob = (jobName: string, salary: number) => {
    changePlayer({ job: jobName, salary })
    notify(`تم قبولك في وظيفة ${jobName}. بالتوفيق في شغلك الجديد!`)
  }

  const resetDemo = () => {
    localStorage.removeItem(STORAGE_KEY)
    setPlayer(null)
    setPage('home')
    setShowReset(false)
    notify('تمت إعادة التجربة. ابدأ شخصية جديدة.')
  }

  if (!player) {
    return <Onboarding data={onboarding} setData={setOnboarding} onStart={startLife} />
  }

  return (
    <div className="app-shell" dir="rtl">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup"><div className="brand-mark">K<span>.</span></div><div><div className="brand-name">KIRO <b>LIFE</b></div><div className="brand-sub">حياتك.. قراراتك</div></div></div>
        <div className="world-pill"><span className="live-dot" /> عالم القاهرة <span className="world-live">LIVE</span></div>
        <div className="nav-caption">القائمة الرئيسية</div>
        <nav className="side-nav">
          {navItems.map((item) => {
            const Icon = item.icon
            return <button key={item.id} className={`nav-link ${page === item.id ? 'active' : ''}`} onClick={() => { setPage(item.id); setMenuOpen(false) }}><Icon size={18} strokeWidth={1.8}/><span>{item.label}</span>{page === item.id && <span className="nav-active-dot"/>}</button>
          })}
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-quest"><div className="quest-icon"><Sparkles size={18}/></div><div className="quest-title">ابدأ يومك بمهمة</div><p>قرار صغير النهارده ممكن يغيّر مستقبلك.</p><button onClick={() => setActiveEvent(events.daily)}>اكتشف الحدث <ArrowLeft size={14}/></button></div>
        <button className="sidebar-profile" onClick={() => setPage('profile')}><div className={`avatar avatar-${player.gender}`}>{player.gender === 'male' ? 'م' : 'ن'}</div><div className="sidebar-user"><b>{player.name}</b><span>المستوى {player.level} · {player.personality}</span></div><MoreHorizontal size={18}/></button>
        <div className="sidebar-footer"><ShieldCheck size={13}/> نسخة تجريبية · بيانات محلية</div>
      </aside>

      {menuOpen && <button className="mobile-scrim" aria-label="إغلاق القائمة" onClick={() => setMenuOpen(false)}/>}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-right"><button className="icon-btn mobile-menu" onClick={() => setMenuOpen(true)} aria-label="القائمة"><Menu size={20}/></button><div><div className="top-eyebrow">{new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())}</div><div className="top-title">{pageTitle(page)}</div></div></div>
          <div className="top-actions"><div className="weather-chip"><Sun size={16}/><span>24°</span><small>القاهرة</small></div><button className="icon-btn notification-btn" onClick={() => setActiveEvent(events.daily)} aria-label="الإشعارات"><Activity size={18}/><i/></button><div className="top-avatar">{player.gender === 'male' ? 'م' : 'ن'}</div></div>
        </header>

        <div className="page-wrap">
          {page === 'home' && <Dashboard player={player} greeting={greeting} onPage={setPage} onRest={rest} onEvent={() => setActiveEvent(events.daily)} />}
          {page === 'city' && <CityPage onVisit={(key) => setActiveEvent(events[key] || events.daily)} />}
          {page === 'bank' && <BankPage player={player} amount={moneyAmount} setAmount={setMoneyAmount} action={bankAction} setAction={setBankAction} onSubmit={performBankAction} />}
          {page === 'career' && <CareerPage player={player} onApply={applyJob} onWork={workShift} />}
          {page === 'social' && <SocialPage player={player} notify={notify} />}
          {page === 'assets' && <AssetsPage player={player} onPurchase={purchase} />}
          {page === 'profile' && <ProfilePage player={player} onReset={() => setShowReset(true)} />}
        </div>
        <footer className="main-footer"><span>© 2026 Kiro Life</span><span><i className="live-dot"/> العالم مستمر في التطور</span><span>صُنع ليكون عالمك</span></footer>
      </main>

      <div className="mobile-bottom-nav">
        {navItems.slice(0, 5).map((item) => { const Icon = item.icon; return <button key={item.id} className={page === item.id ? 'selected' : ''} onClick={() => setPage(item.id)}><Icon size={19}/><span>{item.label}</span></button> })}
      </div>

      {toast && <div className="toast"><Check size={17}/>{toast}</div>}
      {activeEvent && <EventModal event={activeEvent} onChoose={chooseEvent} onClose={() => setActiveEvent(null)} />}
      {showReset && <div className="modal-backdrop"><div className="confirm-modal"><div className="modal-icon danger"><TrashIcon/></div><h3>إعادة البداية؟</h3><p>هتمسح الشخصية والبيانات التجريبية المحفوظة على الجهاز ده وتبدأ من جديد.</p><div className="modal-actions"><button className="btn-ghost" onClick={() => setShowReset(false)}>إلغاء</button><button className="btn-danger" onClick={resetDemo}>إعادة التجربة</button></div></div></div>}
    </div>
  )
}

function TrashIcon() { return <X size={20}/> }

function pageTitle(page: Page) {
  const titles: Record<Page, string> = { home: 'نظرة عامة', city: 'استكشف المدينة', bank: 'البنك والمحفظة', career: 'حياتك المهنية', social: 'العلاقات الاجتماعية', assets: 'الممتلكات', profile: 'ملفي الشخصي' }
  return titles[page]
}

function Onboarding({ data, setData, onStart }: { data: OnboardingData; setData: (value: (old: OnboardingData) => OnboardingData) => void; onStart: () => void }) {
  return <div className="onboarding" dir="rtl"><div className="onboard-glow glow-one"/><div className="onboard-glow glow-two"/><header className="onboard-header"><div className="brand-lockup"><div className="brand-mark">K<span>.</span></div><div><div className="brand-name">KIRO <b>LIFE</b></div><div className="brand-sub">Your story starts here</div></div></div><span className="demo-label"><i className="live-dot"/> تجربة تأسيس الشخصية</span></header><div className="onboard-layout"><section className="onboard-copy"><div className="eyebrow"><Sparkles size={14}/> عالم جديد.. اختيارات لا نهائية</div><h1>مش مجرد لعبة.<br/><span>دي حياتك</span> اللي هتبنيها.</h1><p>اختار شخصيتك، ابدأ من نقطة الصفر، وخلي قراراتك ترسم الطريق. مدينة واحدة، فرص كتير، وكل قصة مختلفة.</p><div className="onboard-features"><div><MapPin size={17}/> عالم مفتوح</div><div><Users size={17}/> حياة اجتماعية</div><div><Wallet size={17}/> اقتصاد متكامل</div></div><div className="onboard-city-art"><div className="sun-orb"/><div className="city-skyline"><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="road-line"/></div></section><section className="creation-card"><div className="step-indicator"><span>01</span><div/><span>إنشاء الشخصية</span></div><h2>احكي لنا عن نفسك</h2><p className="muted">دي أول خطوة في رحلتك داخل Kiro Life.</p><label className="field-label">اسم الشخصية</label><input className="text-input" value={data.name} maxLength={24} onChange={(e) => setData((old) => ({ ...old, name: e.target.value }))} placeholder="اكتب الاسم اللي تحب تظهر بيه"/><label className="field-label">اختار شخصيتك</label><div className="gender-options"><button className={`gender-card ${data.gender === 'male' ? 'chosen' : ''}`} onClick={() => setData((old) => ({ ...old, gender: 'male' }))}><span className="gender-emoji male-emoji">♂</span><b>ولد</b><small>شخصية ذكر</small>{data.gender === 'male' && <Check size={16} className="gender-check"/>}</button><button className={`gender-card ${data.gender === 'female' ? 'chosen' : ''}`} onClick={() => setData((old) => ({ ...old, gender: 'female' }))}><span className="gender-emoji female-emoji">♀</span><b>بنت</b><small>شخصية أنثى</small>{data.gender === 'female' && <Check size={16} className="gender-check"/>}</button></div><div className="form-row"><div><label className="field-label">العمر الافتراضي</label><select className="text-input" value={data.age} onChange={(e) => setData((old) => ({ ...old, age: e.target.value }))}>{Array.from({ length: 43 }, (_, i) => i + 18).map((age) => <option key={age} value={age}>{age} سنة</option>)}</select></div><div><label className="field-label">مدينة البداية</label><select className="text-input" value={data.city} onChange={(e) => setData((old) => ({ ...old, city: e.target.value }))}><option>القاهرة الجديدة</option><option>وسط القاهرة</option><option>الإسكندرية</option><option>المنصورة</option></select></div></div><label className="field-label">أقرب وصف لشخصيتك</label><div className="personality-pills">{['طموح', 'اجتماعي', 'هادئ', 'مغامر'].map((item) => <button key={item} className={data.personality === item ? 'picked' : ''} onClick={() => setData((old) => ({ ...old, personality: item }))}>{item}</button>)}</div><button className="btn-primary start-btn" onClick={onStart}>ابدأ حياتك <ArrowLeft size={17}/></button><div className="onboard-note"><ShieldCheck size={14}/> شخصية تجريبية · يمكنك إعادة البداية في أي وقت</div></section></div><div className="onboard-bottom"><span>KIRO LIFE © 2026</span><span>اختياراتك تصنع قصتك</span></div></div>
}

function Dashboard({ player, greeting, onPage, onRest, onEvent }: { player: Character; greeting: string; onPage: (page: Page) => void; onRest: () => void; onEvent: () => void }) {
  const stats = [{ label: 'الصحة', value: player.health, icon: Heart, color: 'coral' }, { label: 'الطاقة', value: player.energy, icon: Zap, color: 'gold' }, { label: 'السعادة', value: player.mood, icon: Sparkles, color: 'violet' }]
  return <div className="dashboard-grid"><div className="content-column"><section className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> يوم جديد في عالمك</div><h1>{greeting}، <span>{player.name}</span></h1><p>كل يوم فرصة جديدة. إيه خطوتك الجاية؟</p></div><div className="date-card"><CalendarDays size={17}/><div><b>اليوم 01</b><small>من رحلتك</small></div></div></section>
    <section className="hero-card"><div className="hero-copy"><div className="hero-kicker"><Sparkles size={14}/> قصتك لسه في أولها</div><h2>ابني حياة<br/><span>على مزاجك.</span></h2><p>طموحك، قراراتك، والناس اللي هتقابلهم.. كل ده بيصنع مستقبلك.</p><button className="btn-light" onClick={onEvent}>اكتشف حدث النهارده <ArrowLeft size={15}/></button></div><div className="hero-art"><div className="hero-sun"/><div className="hero-tower tower-a"/><div className="hero-tower tower-b"/><div className="hero-tower tower-c"/><div className="hero-tower tower-d"/><div className="hero-road"/><div className="hero-road-light"/></div><div className="hero-orb orb-a"/><div className="hero-orb orb-b"/></section>
    <section className="stats-row"><div className="stat-card money-card"><div className="stat-top"><span>إجمالي ثروتك</span><div className="stat-icon mint"><Wallet size={17}/></div></div><div className="stat-number">{fmt(player.cash + player.bank)} <small>ج.م</small></div><div className="stat-bottom"><span className="positive"><TrendingUp size={13}/> بداية مستقرة</span><span>نقد + بنك</span></div></div><div className="stat-card level-card"><div className="stat-top"><span>مستوى الشخصية</span><div className="stat-icon gold"><Award size={17}/></div></div><div className="level-line"><strong>{player.level}</strong><span>مستوى</span></div><div className="xp-track"><i style={{ width: `${Math.min(100, player.xp / Math.max(1, player.level * 100) * 100)}%` }}/></div><div className="stat-bottom"><span>{player.xp} XP</span><span>{player.level * 100} XP للمستوى التالي</span></div></div></section>
    <section className="section-block"><div className="section-heading"><div><h3>حالتك دلوقتي</h3><p>اهتم بنفسك عشان تقدر تكمل.</p></div><button className="text-action" onClick={onRest}>استرح شوية <Moon size={15}/></button></div><div className="condition-card">{stats.map((item) => { const Icon = item.icon; return <div className="condition-item" key={item.label}><div className={`condition-icon ${item.color}`}><Icon size={17}/></div><div className="condition-info"><div><b>{item.label}</b><strong>{item.value}%</strong></div><div className="progress-track"><i className={item.color} style={{ width: `${item.value}%` }}/></div></div></div> })}</div></section>
    <section className="section-block"><div className="section-heading"><div><h3>اختصارات سريعة</h3><p>ابدأ خطوة من هنا.</p></div><button className="text-action" onClick={() => onPage('city')}>كل الأماكن <ChevronLeft size={15}/></button></div><div className="quick-grid"><button className="quick-card" onClick={() => onPage('bank')}><div className="quick-icon mint"><Landmark size={20}/></div><b>البنك</b><span>إدارة أموالك</span><ArrowLeft size={14}/></button><button className="quick-card" onClick={() => onPage('career')}><div className="quick-icon blue"><BriefcaseBusiness size={20}/></div><b>الشغل</b><span>ابني مستقبلك</span><ArrowLeft size={14}/></button><button className="quick-card" onClick={() => onPage('social')}><div className="quick-icon pink"><Heart size={20}/></div><b>العلاقات</b><span>قابل ناس جديدة</span><ArrowLeft size={14}/></button><button className="quick-card" onClick={() => onPage('assets')}><div className="quick-icon orange"><CarFront size={20}/></div><b>ممتلكاتي</b><span>وسع اختياراتك</span><ArrowLeft size={14}/></button></div></section>
  </div><aside className="right-column"><section className="mini-profile panel-card"><div className="profile-cover"><div className="cover-shape shape-1"/><div className="cover-shape shape-2"/></div><div className={`profile-avatar avatar-${player.gender}`}>{player.gender === 'male' ? 'م' : 'ن'}</div><div className="mini-profile-info"><h3>{player.name}</h3><span><MapPin size={13}/>{player.city}</span><div className="profile-badges"><i><Star size={12}/> المستوى {player.level}</i><i><Crown size={12}/>{player.personality}</i></div></div><div className="profile-details"><div><span>المهنة</span><b>{player.job}</b></div><div><span>الحالة الاجتماعية</span><b>{player.relationship}</b></div><div><span>العمر</span><b>{player.age} سنة</b></div></div><button className="profile-link" onClick={() => onPage('profile')}>عرض الملف الشخصي <ArrowLeft size={15}/></button></section>
    <section className="balance-panel panel-card"><div className="panel-title"><div><h3>أموالك</h3><p>ملخص حساباتك</p></div><div className="stat-icon mint"><Wallet size={17}/></div></div><div className="balance-line"><span><Banknote size={15}/> المحفظة</span><b>{fmt(player.cash)} <small>ج.م</small></b></div><div className="balance-line"><span><Landmark size={15}/> الحساب البنكي</span><b>{fmt(player.bank)} <small>ج.م</small></b></div><button className="btn-outline full" onClick={() => onPage('bank')}>افتح البنك <ArrowLeft size={15}/></button></section>
    <section className="daily-panel panel-card"><div className="daily-icon"><Sparkles size={18}/></div><div className="daily-content"><span>اقتراح اليوم</span><h3>خد خطوة لمستقبلك</h3><p>جرّب تقدم على وظيفة أو اتعرف على مكان جديد في المدينة.</p></div><button onClick={onEvent} aria-label="افتح الحدث"><ArrowLeft size={17}/></button></section>
    <section className="mini-weather panel-card"><div className="weather-big"><Sun size={25}/><div><b>24°</b><span>مشمس</span></div></div><div><b>القاهرة</b><span>طقس مناسب للخروج</span></div></section>
  </aside></div>
}

function CityPage({ onVisit }: { onVisit: (key: string) => void }) {
  return <div className="subpage"><div className="page-intro"><div><div className="eyebrow"><MapPin size={14}/> عالمك بيتوسع</div><h1>أهلاً بيك في <span>المدينة.</span></h1><p>كل منطقة فيها فرص وناس وحكايات مختلفة. اختار وجهتك.</p></div><div className="weather-chip large"><Sun size={19}/><span>24°</span><small>القاهرة</small></div></div><div className="city-banner"><div className="city-banner-copy"><span>KIRO CITY · EST. 2026</span><h2>مدينة الفرص<br/>والحكايات.</h2><p>اكتشف أماكن جديدة، قابل ناس، وخلي كل مشوار له معنى.</p><div className="city-meta"><span><MapPin size={14}/> 6 مناطق متاحة</span><span><Clock3 size={14}/> المدينة مفتوحة دائمًا</span></div></div><div className="city-illustration"><div className="city-moon"/><div className="city-building b1"/><div className="city-building b2"/><div className="city-building b3"/><div className="city-building b4"/><div className="city-building b5"/><div className="city-street"/></div></div><div className="section-heading page-section-heading"><div><h3>مناطق المدينة</h3><p>اختار مكان وروح استكشفه.</p></div><span className="small-counter">06 أماكن</span></div><div className="places-grid">{cityPlaces.map((place) => { const Icon = place.icon; return <article className="place-card" key={place.title}><div className={`place-art ${place.tint}`}><div className="place-art-grid"/><div className="place-icon"><Icon size={25}/></div><span className="place-open"><i className="live-dot"/> متاح الآن</span></div><div className="place-info"><div><h3>{place.title}</h3><p>{place.description}</p></div><span className="place-status">{place.status}</span><button className="btn-outline full" onClick={() => onVisit(place.event)}>ادخل المنطقة <ArrowLeft size={15}/></button></div></article> })}</div><div className="notice-box"><ShieldCheck size={18}/><div><b>العالم في مرحلة التجربة</b><p>المناطق والأحداث المعروضة حاليًا نماذج أولية. ربط حركة اللاعبين الحقيقية والمدينة المشتركة هي المرحلة التالية.</p></div></div></div>
}

function BankPage({ player, amount, setAmount, action, setAction, onSubmit }: { player: Character; amount: string; setAmount: (value: string) => void; action: 'deposit' | 'withdraw'; setAction: (value: 'deposit' | 'withdraw') => void; onSubmit: () => void }) {
  return <div className="subpage"><div className="page-intro"><div><div className="eyebrow"><ShieldCheck size={14}/> معاملاتك تحت السيطرة</div><h1>إدارة <span>أموالك.</span></h1><p>تابع رصيدك، ونظّم فلوسك بين المحفظة والحساب البنكي.</p></div><div className="bank-secure"><ShieldCheck size={17}/> حساب تجريبي آمن محليًا</div></div><div className="bank-overview"><div className="bank-main-card"><div className="bank-card-top"><div className="brand-mini">K<span>.</span> BANK</div><span className="card-type">CURRENT ACCOUNT</span></div><div className="bank-chip"><i/><i/><i/><i/></div><span className="bank-label">إجمالي الرصيد البنكي</span><div className="bank-balance">{fmt(player.bank)} <small>جنيه</small></div><div className="bank-card-bottom"><div><span>صاحب الحساب</span><b>{player.name}</b></div><div><span>نوع الحساب</span><b>حساب يومي</b></div><div className="nfc-mark"><CreditCard size={26}/></div></div></div><div className="bank-side-stats"><div className="bank-stat-card"><div className="stat-icon mint"><Wallet size={18}/></div><span>المحفظة النقدية</span><b>{fmt(player.cash)} <small>ج.م</small></b><small>متاح معاك للاستخدام</small></div><div className="bank-stat-card"><div className="stat-icon blue"><CircleDollarSign size={18}/></div><span>إجمالي أموالك</span><b>{fmt(player.cash + player.bank)} <small>ج.م</small></b><small>المحفظة + البنك</small></div></div></div><div className="bank-actions-grid"><section className="panel-card transfer-card"><div className="section-heading"><div><h3>إدارة الرصيد</h3><p>حوّل بين المحفظة وحسابك البنكي.</p></div><div className="stat-icon mint"><ArrowLeftRight size={18}/></div></div><div className="transaction-tabs"><button className={action === 'deposit' ? 'active' : ''} onClick={() => setAction('deposit')}><ArrowDownLeft size={16}/> إيداع</button><button className={action === 'withdraw' ? 'active' : ''} onClick={() => setAction('withdraw')}><ArrowUpRight size={16}/> سحب</button></div><label className="field-label">المبلغ بالجنيه</label><div className="amount-input-wrap"><input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ''))}/><span>ج.م</span></div><div className="amount-presets">{[100, 500, 1000, 2500].map((value) => <button key={value} onClick={() => setAmount(String(value))}>{fmt(value)}</button>)}</div><div className="transfer-summary"><span>{action === 'deposit' ? 'من المحفظة' : 'من البنك'}</span><ArrowLeftRight size={15}/><span>{action === 'deposit' ? 'إلى البنك' : 'إلى المحفظة'}</span></div><button className="btn-primary full" onClick={onSubmit}>{action === 'deposit' ? 'تأكيد الإيداع' : 'تأكيد السحب'} <ArrowLeft size={16}/></button><p className="form-hint"><ShieldCheck size={13}/> لا توجد رسوم على التحويلات التجريبية.</p></section><section className="panel-card transactions-card"><div className="section-heading"><div><h3>آخر المعاملات</h3><p>حركة حسابك الأخيرة.</p></div><span className="small-counter">تجريبي</span></div><div className="empty-transactions"><div className="empty-icon"><ArrowLeftRight size={22}/></div><b>لسه مفيش معاملات</b><p>أول ما تعمل إيداع أو سحب، تفاصيل العملية هتظهر هنا.</p></div></section></div><div className="notice-box"><ShieldCheck size={18}/><div><b>معلومة مهمة</b><p>الأرصدة في النسخة دي تجريبية ومحفوظة على نفس الجهاز. التحويلات بين لاعبين حقيقيين والدفتر المالي الآمن يتطلبان Backend وقاعدة بيانات.</p></div></div></div>
}

function CareerPage({ player, onApply, onWork }: { player: Character; onApply: (name: string, salary: number) => void; onWork: () => void }) {
  return <div className="subpage"><div className="page-intro"><div><div className="eyebrow"><BriefcaseBusiness size={14}/> مستقبلك المهني</div><h1>اشتغل على <span>حلمك.</span></h1><p>اختار مجال يناسبك، طوّر خبرتك، وخلي تعبك ينعكس على دخلك.</p></div><div className="career-level"><Award size={18}/><span>المستوى {player.level}</span></div></div><div className="career-current"><div className="current-job-icon"><BriefcaseBusiness size={24}/></div><div className="current-job-info"><span>وظيفتك الحالية</span><h3>{player.job}</h3><p>{player.salary ? `راتب شهري ${fmt(player.salary)} ج.م` : 'لسه مستني أول فرصة مناسبة ليك.'}</p></div><button className="btn-primary" onClick={onWork} disabled={!player.salary || player.energy < 20}>ابدأ وردية <ArrowLeft size={15}/></button></div><div className="section-heading page-section-heading"><div><h3>فرص متاحة</h3><p>اختار الوظيفة اللي شايف نفسك فيها.</p></div><span className="small-counter">06 فرص</span></div><div className="jobs-grid">{jobs.map((job) => { const Icon = job.icon; const current = player.job === job.name; return <article className={`job-card ${current ? 'job-current' : ''}`} key={job.name}><div className="job-card-top"><div className="job-icon"><Icon size={21}/></div><span className="job-level">{job.level}</span></div><span className="job-field">{job.field}</span><h3>{job.name}</h3><p>{job.description}</p><div className="job-salary"><span>راتب شهري يبدأ من</span><b>{fmt(job.salary)} <small>ج.م</small></b></div><button className={current ? 'btn-outline full' : 'btn-primary full'} onClick={() => onApply(job.name, job.salary)} disabled={current}>{current ? 'وظيفتك الحالية' : 'التقديم للوظيفة'} {!current && <ArrowLeft size={15}/>}</button></article> })}</div><div className="notice-box"><GraduationCap size={18}/><div><b>الخبرة بتفرق</b><p>في الإصدار القادم، بعض الوظائف هتحتاج مؤهلات أو خبرة، والترقيات هتفتح فرص برواتب أعلى.</p></div></div></div>
}

function SocialPage({ player, notify }: { player: Character; notify: (message: string) => void }) {
  return <div className="subpage"><div className="page-intro"><div><div className="eyebrow"><Heart size={14}/> الناس جزء من الحكاية</div><h1>حياتك <span>مش لوحدك.</span></h1><p>الصداقة والثقة والاختيارات المتبادلة بتبني علاقات تستاهل.</p></div><div className="social-status"><Users size={17}/> مجتمع المدينة</div></div><div className="relationship-hero"><div className="relationship-art"><div className="heart-glow"><Heart size={46}/></div><div className="orbit orbit-one"/><div className="orbit orbit-two"/></div><div className="relationship-copy"><span>حالتك الاجتماعية</span><h2>{player.relationship}</h2><p>لسه قدامك فرص تتعرف على ناس جديدة، وتبني صداقات وعلاقات قائمة على الاحترام والتفاهم.</p><button className="btn-light" onClick={() => notify('التعارف مع لاعبين حقيقيين هيتفعل عند ربط العالم المشترك.')}>اكتشف المجتمع <ArrowLeft size={15}/></button></div></div><div className="social-options"><article className="social-card"><div className="social-card-icon blue"><Users size={21}/></div><h3>كوّن صداقات</h3><p>قابل سكان المدينة وابدأ حوارات واكتشف اهتمامات مشتركة.</p><button onClick={() => notify('نظام الأصدقاء الحقيقيين هيحتاج ربط حسابات اللاعبين.')}>قريبًا <ArrowLeft size={14}/></button></article><article className="social-card"><div className="social-card-icon pink"><Heart size={21}/></div><h3>العلاقات العاطفية</h3><p>تعارف متبادل، توافق، وخطوات تدريجية لبناء علاقة.</p><button onClick={() => notify('نظام العلاقات في مرحلة التصميم.')}>قريبًا <ArrowLeft size={14}/></button></article><article className="social-card"><div className="social-card-icon gold"><Gem size={21}/></div><h3>الزواج والأسرة</h3><p>قرار مشترك، زفاف، بيت، ومسؤوليات مشتركة بين الطرفين.</p><button onClick={() => notify('الزواج هيكون بموافقة الطرفين وبعد تفعيل اللاعبين الحقيقيين.')}>قريبًا <ArrowLeft size={14}/></button></article></div><div className="notice-box"><ShieldCheck size={18}/><div><b>العلاقات مبنية على الموافقة والخصوصية</b><p>النسخة الحالية تعرض تصميم النظام فقط. لن يتم إنشاء علاقات أو زواج فعلي إلا بين حسابات لاعبين حقيقيين وبموافقة واضحة من الطرفين.</p></div></div></div>
}

function AssetsPage({ player, onPurchase }: { player: Character; onPurchase: (kind: 'home' | 'vehicle') => void }) {
  const propertyOwned = player.home !== 'سكن مؤقت'
  const carOwned = player.vehicle !== 'لا يوجد'
  return <div className="subpage"><div className="page-intro"><div><div className="eyebrow"><Gem size={14}/> اللي بتملكه بيحكي عنك</div><h1>ممتلكاتك <span>وأصولك.</span></h1><p>ابدأ بحاجة بسيطة، ومع الوقت ابنِ المكان اللي تحب تعيش فيه.</p></div><div className="assets-total"><span>قيمة الأصول</span><b>{propertyOwned ? '24,000' : '0'} <small>ج.م</small></b></div></div><div className="assets-grid"><article className="asset-card"><div className="asset-art house-art"><div className="house-window w1"/><div className="house-window w2"/><div className="house-door"/><div className="house-roof"/></div><div className="asset-info"><div className="asset-heading"><div><span>العقارات</span><h3>{propertyOwned ? player.home : 'شقة استوديو'}</h3></div><span className={`ownership ${propertyOwned ? 'owned' : ''}`}>{propertyOwned ? 'مملوك' : 'متاح'}</span></div><p>{propertyOwned ? 'عندك عنوان خاص بيك في المدينة. حافظ عليه وطوّره.' : 'مساحة صغيرة تبدأ منها وتحوّلها لبيتك الخاص.'}</p><div className="asset-price"><span>{propertyOwned ? 'القيمة التقديرية' : 'سعر الشراء'}</span><b>24,000 <small>ج.م</small></b></div><button className={propertyOwned ? 'btn-outline full' : 'btn-primary full'} disabled={propertyOwned} onClick={() => onPurchase('home')}>{propertyOwned ? 'تم الشراء' : 'شراء العقار'} {!propertyOwned && <ArrowLeft size={15}/>}</button></div></article><article className="asset-card"><div className="asset-art car-art"><div className="car-shape"><div className="car-window"/><div className="car-wheel cw1"/><div className="car-wheel cw2"/></div><div className="road-dash"/></div><div className="asset-info"><div className="asset-heading"><div><span>المركبات</span><h3>{carOwned ? player.vehicle : 'City Compact'}</h3></div><span className={`ownership ${carOwned ? 'owned' : ''}`}>{carOwned ? 'مملوك' : 'متاح'}</span></div><p>{carOwned ? 'مركبتك جاهزة لمشاوير المدينة. اهتم بالصيانة.' : 'سيارة اقتصادية مناسبة للتنقلات اليومية.'}</p><div className="asset-price"><span>{carOwned ? 'القيمة التقديرية' : 'سعر الشراء'}</span><b>18,000 <small>ج.م</small></b></div><button className={carOwned ? 'btn-outline full' : 'btn-primary full'} disabled={carOwned} onClick={() => onPurchase('vehicle')}>{carOwned ? 'تم الشراء' : 'شراء السيارة'} {!carOwned && <ArrowLeft size={15}/>}</button></div></article></div><div className="empty-assets"><Package size={22}/><div><b>مساحة لممتلكات أكتر</b><span>المتاجر، الشركات، الأراضي، والأثاث هتكون متاحة في تحديثات جاية.</span></div></div></div>
}

function ProfilePage({ player, onReset }: { player: Character; onReset: () => void }) {
  const details = [{ label: 'الاسم', value: player.name }, { label: 'النوع', value: player.gender === 'male' ? 'ولد' : 'بنت' }, { label: 'العمر', value: `${player.age} سنة` }, { label: 'المدينة', value: player.city }, { label: 'الشخصية', value: player.personality }, { label: 'المهنة', value: player.job }, { label: 'الحالة الاجتماعية', value: player.relationship }, { label: 'تاريخ البداية', value: new Date(player.joinedAt).toLocaleDateString('ar-EG') }]
  return <div className="subpage"><div className="page-intro"><div><div className="eyebrow"><UserRound size={14}/> هويتك في العالم</div><h1>ملفك <span>الشخصي.</span></h1><p>تفاصيل شخصيتك وتقدمك في Kiro Life.</p></div><div className="level-chip"><Award size={17}/> المستوى {player.level}</div></div><div className="profile-page-card"><div className="profile-page-cover"><div className="profile-cover-orb"/><div className="profile-cover-lines"/></div><div className="profile-page-main"><div className={`profile-page-avatar avatar-${player.gender}`}>{player.gender === 'male' ? 'م' : 'ن'}</div><div className="profile-page-title"><h2>{player.name}</h2><p><MapPin size={14}/>{player.city} <span/> منذ بداية الرحلة</p></div><div className="xp-badge"><Star size={14}/> المستوى {player.level}</div></div><div className="profile-detail-grid">{details.map((detail) => <div className="detail-cell" key={detail.label}><span>{detail.label}</span><b>{detail.value}</b></div>)}</div></div><div className="section-heading page-section-heading"><div><h3>تقدمك في الحياة</h3><p>مؤشراتك الحالية.</p></div></div><div className="profile-metrics"><div><Heart size={18}/><span>الصحة</span><b>{player.health}%</b></div><div><Zap size={18}/><span>الطاقة</span><b>{player.energy}%</b></div><div><Sparkles size={18}/><span>السعادة</span><b>{player.mood}%</b></div><div><TrendingUp size={18}/><span>الخبرة</span><b>{player.xp} XP</b></div></div><div className="settings-card"><div><h3>إعدادات التجربة</h3><p>إدارة بيانات الشخصية المحفوظة على الجهاز.</p></div><button className="btn-danger-outline" onClick={onReset}>إعادة إنشاء الشخصية <ArrowLeft size={15}/></button></div><div className="notice-box"><ShieldCheck size={18}/><div><b>خصوصية بياناتك</b><p>بيانات النسخة التجريبية محفوظة في متصفحك فقط، ولا يتم إرسالها إلى سيرفر. عند ربط حساب تيليجرام، سيتم استبدال التخزين المحلي بنظام حسابات آمن.</p></div></div></div>
}

function EventModal({ event, onChoose, onClose }: { event: StoryEvent; onChoose: (choice: StoryEvent['choices'][number]) => void; onClose: () => void }) {
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}><div className="event-modal"><button className="modal-close" onClick={onClose}><X size={18}/></button><div className="event-art"><div className="event-orb"><Sparkles size={30}/></div><div className="event-stars">✦　·　✧　　·</div></div><div className="event-body"><span className="event-category"><Sparkles size={13}/>{event.category}</span><h2>{event.title}</h2><p>{event.description}</p><div className="event-choices"><span className="field-label">هتتصرف إزاي؟</span>{event.choices.map((choice, index) => <button key={choice.label} className="event-choice" onClick={() => onChoose(choice)}><span className="choice-number">0{index + 1}</span><span className="choice-copy"><b>{choice.label}</b><small>{choice.detail}</small></span><ChevronLeft size={18}/></button>)}</div><div className="event-footnote"><ShieldCheck size={13}/> قرارك هيأثر على مؤشرات شخصيتك.</div></div></div></div>
}

export default App
