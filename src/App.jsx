import { useEffect, useState } from 'react'
import { demoDb, emptyDb, migrateV3, SCHOOL_CODE } from './lib/seed.js'
import { clean, nextId, roleAr, hashPassword, newSalt } from './lib/util.js'
import { Card } from './components/ui.jsx'
import Dashboard from './views/Dashboard.jsx'
import Structure from './views/Structure.jsx'
import Timetable from './views/Timetable.jsx'
import Results from './views/Results.jsx'
import Attendance from './views/Attendance.jsx'
import Homework from './views/Homework.jsx'
import Behavior from './views/Behavior.jsx'
import { Announcements, Messages } from './views/Comms.jsx'
import Fees from './views/Fees.jsx'
import { Landing, Auth } from './views/Landing.jsx'

// قاعدة البيانات v4: بذرة تجريبية ممتلئة عند أول فتح، وتُحفظ التعديلات في localStorage
const KEY = 'school-portal-db-v4'
const OLD_KEY = 'school-portal-db-v3'
function loadDb() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const db = JSON.parse(raw)
      if (db && db.version === 4) return db
    }
    const old = localStorage.getItem(OLD_KEY)
    if (old) {
      const migrated = migrateV3(JSON.parse(old))
      if (migrated.users.length) return migrated
    }
  } catch { /* بذرة تجريبية عند أي خطأ */ }
  return demoDb()
}
const sessionUser = db => {
  try {
    const s = JSON.parse(sessionStorage.getItem('school-user-v4'))
    return s ? db.users.find(u => u.id === s.id && u.status === 'active') || null : null
  } catch { return null }
}

const NAV = [
  { id: 'dashboard', icon: '🏠', label: 'اللوحة الرئيسية', roles: ['principal', 'teacher', 'student', 'parent'] },
  { id: 'structure', icon: '🏗️', label: 'الهيكل والمستخدمون', roles: ['principal'] },
  { id: 'timetable', icon: '🗓️', label: 'الجدول الأسبوعي', roles: ['principal', 'teacher', 'student', 'parent'] },
  { id: 'results', icon: '📝', label: 'النتائج والترتيب', roles: ['principal', 'teacher', 'student', 'parent'] },
  { id: 'attendance', icon: '✅', label: 'الحضور والغياب', roles: ['principal', 'teacher', 'student', 'parent'] },
  { id: 'homework', icon: '📚', label: 'الواجبات', roles: ['principal', 'teacher', 'student', 'parent'] },
  { id: 'behavior', icon: '⭐', label: 'السلوك والملاحظات', roles: ['principal', 'teacher', 'student', 'parent'] },
  { id: 'announcements', icon: '📢', label: 'الإعلانات', roles: ['principal', 'teacher', 'student', 'parent'] },
  { id: 'messages', icon: '💬', label: 'الاستفسارات', roles: ['principal', 'teacher', 'student', 'parent'] },
  { id: 'fees', icon: '💳', label: 'الرسوم والفواتير', roles: ['principal', 'student', 'parent'] },
  { id: 'settings', icon: '⚙️', label: 'الإعدادات', roles: ['principal', 'teacher', 'student', 'parent'] },
]

export default function App() {
  const [db, setDb] = useState(loadDb)
  const [user, setUser] = useState(() => sessionUser(loadDb()))
  const [view, setView] = useState(user ? 'dashboard' : 'landing')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(db)) }, [db])
  useEffect(() => {
    if (user) sessionStorage.setItem('school-user-v4', JSON.stringify({ id: user.id }))
    else sessionStorage.removeItem('school-user-v4')
  }, [user])
  const liveUser = user ? db.users.find(u => u.id === user.id) || user : null

  const notify = (text, isErr = false) => { setMsg(isErr ? '' : text); setErr(isErr ? text : '') }
  const update = mutator => setDb(prev => {
    const draft = structuredClone(prev)
    mutator(draft)
    return draft
  })
  const go = v => setView(v)
  const navGo = v => { setMsg(''); setErr(''); setView(v) }

  async function register(f) {
    const name = clean(f.name, 60)
    const email = clean(f.email, 120).toLowerCase()
    if (!name) return 'أدخل الاسم.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'أدخل بريداً إلكترونياً صحيحاً.'
    if ((f.password || '').length < 6) return 'كلمة السر 6 أحرف على الأقل.'
    if (f.password !== f.confirm) return 'كلمتا السر غير متطابقتين.'
    if (db.users.some(u => u.email === email)) return 'هذا البريد مسجل مسبقاً، سجّل الدخول.'
    const hasPrincipal = db.users.some(u => u.role === 'principal' && u.status === 'active')
    const role = hasPrincipal ? (['teacher', 'student', 'parent'].includes(f.role) ? f.role : 'student') : 'principal'
    if (hasPrincipal && clean(f.code, 20).toUpperCase() !== db.school.code.toUpperCase())
      return `كود المدرسة غير صحيح. اطلبه من الإدارة (للتجربة: ${SCHOOL_CODE}).`
    const salt = newSalt()
    const passwordHash = await hashPassword(f.password, salt)
    const u = {
      id: nextId(db.users), name, email, salt, passwordHash, role,
      sectionId: null, childIds: [], status: hasPrincipal ? 'pending' : 'active', avatar: '🎒',
    }
    update(d => d.users.push(u))
    if (hasPrincipal) {
      notify('وصل طلب انضمامك. ستوافق الإدارة عليه وتربطك بشعبتك أو أبنائك، ثم تستطيع تسجيل الدخول.')
      go('landing')
    } else {
      setUser(u); notify('أُنشئ حسابك، وأنت مدير المدرسة. ابدأ من قسم الهيكل والمستخدمون.'); go('dashboard')
    }
    return ''
  }
  async function login(f) {
    const email = clean(f.email, 120).toLowerCase()
    // قفل مؤقت ضد تخمين كلمات السر (محور المختبر): 5 محاولات فاشلة = قفل 5 دقائق
    const lockKey = 'school-login-lock-v4'
    let locks = {}
    try { locks = JSON.parse(localStorage.getItem(lockKey)) || {} } catch { locks = {} }
    const lock = locks[email] || { count: 0, until: 0 }
    if (lock.until > Date.now())
      return `محاولات دخول فاشلة كثيرة. حاول بعد ${Math.ceil((lock.until - Date.now()) / 60000)} دقيقة.`
    const u = db.users.find(x => x.email === email)
    if (!u || !u.passwordHash || (await hashPassword(f.password || '', u.salt)) !== u.passwordHash) {
      lock.count += 1
      if (lock.count >= 5) { lock.until = Date.now() + 5 * 60000; lock.count = 0 }
      locks[email] = lock
      try { localStorage.setItem(lockKey, JSON.stringify(locks)) } catch { /* تجاهل */ }
      return 'البريد الإلكتروني أو كلمة السر غير صحيحة.'
    }
    delete locks[email]
    try { localStorage.setItem(lockKey, JSON.stringify(locks)) } catch { /* تجاهل */ }
    if (u.status === 'pending') return 'حسابك بانتظار موافقة إدارة المدرسة على طلب الانضمام.'
    setUser(u); notify(`أهلاً بك، ${u.name}.`); go('dashboard')
    return ''
  }
  const exploreAs = role => {
    const u = db.users.find(x => x.role === role && x.status === 'active')
    if (!u) return notify('لا يوجد حساب تجريبي لهذا الدور. استعد البيانات التجريبية من صفحة الدخول.', true)
    setUser(u); notify(`أنت تستكشف الآن كـ${roleAr[role]} (${u.name}) ببيانات تجريبية.`); go('dashboard')
  }
  const resetDemo = () => {
    if (!window.confirm('استعادة البيانات التجريبية؟ ستُفقد تعديلاتك الحالية في هذا المتصفح.')) return
    setDb(demoDb()); setUser(null); notify('استُعيدت البيانات التجريبية الممتلئة.'); go('landing')
  }
  const startEmpty = () => {
    if (!window.confirm('البدء من الصفر بمدرسة فارغة؟ ستُفقد البيانات الحالية في هذا المتصفح، وأول حساب يُنشأ يصبح المدير.')) return
    setDb(emptyDb()); setUser(null); notify('مدرسة فارغة جاهزة. أنشئ أول حساب ليكون المدير.'); go('auth')
  }

  if (!liveUser || view === 'landing' || view === 'auth') {
    return (
      <div className="landing">
        <header className="topbar">
          <strong>🏫 {db.school.name}</strong>
          <div className="row-actions">
            {liveUser && <button className="btn ghost small" onClick={() => go('dashboard')}>لوحتي</button>}
            <button className="btn primary small" onClick={() => go('auth')}>تسجيل الدخول</button>
          </div>
        </header>
        <main className="content">
          {msg && <p className="alert-ok">{msg}</p>}
          {err && <p className="alert-err">{err}</p>}
          {view === 'auth'
            ? <Auth onLogin={login} onRegister={register} exploreAs={exploreAs} resetDemo={resetDemo} startEmpty={startEmpty} />
            : <Landing db={db} exploreAs={exploreAs} goAuth={() => go('auth')} />}
        </main>
        <footer className="small muted" style={{ textAlign: 'center', padding: 16 }}>
          {db.school.name} — مشروع مادة ويب 4 — إعداد الطالب حمزة الشهابي — إشراف م. عبد الله الحاج عمر
        </footer>
      </div>
    )
  }

  const nav = NAV.filter(n => n.roles.includes(liveUser.role))
  const pendingCount = db.users.filter(u => u.status === 'pending').length
  const props = { db, user: liveUser, update, notify, go }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">🏫 {db.school.name}</div>
        <nav className="side-nav">
          {nav.map(n => (
            <button key={n.id} className={view === n.id ? 'active' : ''} onClick={() => navGo(n.id)}>
              {n.icon} {n.label}
              {n.id === 'structure' && pendingCount > 0 ? ` (${pendingCount})` : ''}
            </button>
          ))}
        </nav>
        <div className="side-user">
          <div>{liveUser.avatar || '👤'} <strong>{liveUser.name}</strong></div>
          <div className="small">{roleAr[liveUser.role]} • كود المدرسة: <span dir="ltr">{db.school.code}</span></div>
          <button className="btn ghost small" onClick={() => { setUser(null); go('landing') }}>تسجيل الخروج</button>
        </div>
      </aside>
      <main className="main-area">
        <div className="content">
          {msg && <p className="alert-ok">{msg}</p>}
          {err && <p className="alert-err">{err}</p>}
          {view === 'dashboard' && <Dashboard {...props} />}
          {view === 'structure' && <Structure {...props} />}
          {view === 'timetable' && <Timetable {...props} />}
          {view === 'results' && <Results {...props} />}
          {view === 'attendance' && <Attendance {...props} />}
          {view === 'homework' && <Homework {...props} />}
          {view === 'behavior' && <Behavior {...props} />}
          {view === 'announcements' && <Announcements {...props} />}
          {view === 'messages' && <Messages {...props} />}
          {view === 'fees' && <Fees {...props} />}
          {view === 'settings' && (
            <Settings db={db} user={liveUser} update={update} notify={notify}
              resetDemo={resetDemo} startEmpty={startEmpty} />
          )}
        </div>
      </main>
    </div>
  )
}

function Settings({ db, user, update, notify, resetDemo, startEmpty }) {
  const [pw, setPw] = useState('')
  const changePassword = async e => {
    e.preventDefault()
    if (pw.length < 6) return notify('كلمة السر 6 أحرف على الأقل.', true)
    const salt = newSalt()
    const passwordHash = await hashPassword(pw, salt)
    update(d => { const u = d.users.find(x => x.id === user.id); u.salt = salt; u.passwordHash = passwordHash })
    setPw(''); notify('حُفظت كلمة سرك الجديدة مملّحة ومجزّأة SHA-256.')
  }
  return (
    <div>
      <h2 className="page-title">⚙️ الإعدادات</h2>
      <div className="grid-2">
        <Card title="حسابي">
          <p>{user.avatar} <strong>{user.name}</strong> — {roleAr[user.role]}</p>
          <p className="small muted" dir="ltr">{user.email}</p>
          <form className="form-grid" onSubmit={changePassword}>
            <label className="field"><span>كلمة سر جديدة</span>
              <input type="password" value={pw} onChange={e => setPw(e.target.value)} dir="ltr" /></label>
            <button className="btn primary small" type="submit">تغيير كلمة السر</button>
          </form>
        </Card>
        <Card title="بيانات المدرسة التجريبية">
          <p className="small">
            البيانات تُحفظ في متصفح هذا الجهاز (localStorage) لأن المشروع يعمل على استضافة مجانية دون خادم.
            كل متصفح له نسخته، والخطوة التالية إنتاجياً هي خادم وقاعدة بيانات مركزية.
          </p>
          <div className="row-actions">
            <button className="btn ghost small" onClick={resetDemo}>↺ استعادة البيانات التجريبية</button>
            {user.role === 'principal' && <button className="btn danger small" onClick={startEmpty}>تصفير وبدء من الصفر</button>}
          </div>
          <p className="small muted">كود المدرسة الحالي: <strong dir="ltr">{db.school.code}</strong> — يُعطى للمعلّمين والطلاب وأولياء الأمور عند الانضمام.</p>
        </Card>
      </div>
      <Card title="عن المشروع">
        <p>
          بوابة مدرسة عمر المختار — مشروع مادة ويب 4، إعداد الطالب حمزة الشهابي، إشراف م. عبد الله الحاج عمر.
          مبنية بـReact وVite وقاعدة بيانات JSON، بأدوار أربعة وصلاحيات لكل دور.
        </p>
      </Card>
    </div>
  )
}
