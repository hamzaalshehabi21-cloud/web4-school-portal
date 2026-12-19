
import { useEffect, useMemo, useState } from 'react'
import seed from './database.json'

// قاعدة البيانات JSON: تُبذر من database.json وتُحفظ التعديلات في localStorage
const KEY = 'school-portal-db-v3'
function loadDb() {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw) } catch {}
  return structuredClone(seed)
}
const roleAr = { principal: 'المدير', teacher: 'أستاذ', student: 'طالب' }
const clean = (s, max = 300) => String(s ?? '').trim().slice(0, max)
const nextId = rows => rows.length ? Math.max(...rows.map(r => r.id)) + 1 : 1
const today = () => new Date().toISOString().slice(0, 10)
// تشفير كلمة السر قبل حفظها في قاعدة JSON: ملح عشوائي + SHA-256
async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(salt + ':' + password)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
}
const newSalt = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('')

export default function App() {
  const [db, setDb] = useState(loadDb)
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('school-user')) } catch { return null }
  })
  const [view, setView] = useState('home')
  const [msg, setMsg] = useState('')
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(db)) }, [db])
  useEffect(() => {
    if (user) sessionStorage.setItem('school-user', JSON.stringify(user))
    else sessionStorage.removeItem('school-user')
  }, [user])

  const students = useMemo(() => db.users.filter(u => u.role === 'student'), [db])
  const staff = user && ['teacher', 'principal'].includes(user.role)

  // إنشاء الحساب بالإيميل وكلمة السر فقط، وتُحفظ كلمة السر مشفرة في JSON
  async function register(email, password) {
    email = clean(email, 120).toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'أدخل بريداً إلكترونياً صحيحاً.'
    if (password.length < 6) return 'كلمة السر 6 أحرف على الأقل.'
    if (db.users.some(u => u.email === email)) return 'هذا البريد مسجل مسبقاً، سجّل الدخول.'
    const salt = newSalt(); const passwordHash = await hashPassword(password, salt)
    const u = { id: nextId(db.users), name: email.split('@')[0], email, salt, passwordHash,
      role: db.users.length === 0 ? 'principal' : 'student' }
    setDb(prev => ({ ...prev, users: [...prev.users, u] }))
    setUser({ id: u.id, name: u.name, email: u.email, role: u.role })
    setMsg(db.users.length === 0 ? 'أُنشئ حسابك، وأنت مدير الموقع.' : 'أُنشئ حسابك بنجاح.')
    setView('dashboard'); return ''
  }
  async function login(email, password) {
    email = clean(email, 120).toLowerCase()
    const u = db.users.find(x => x.email === email)
    if (!u || !u.passwordHash || (await hashPassword(password, u.salt)) !== u.passwordHash)
      return 'البريد الإلكتروني أو كلمة السر غير صحيحة.'
    setUser({ id: u.id, name: u.name, email: u.email, role: u.role })
    setMsg(''); setView('dashboard'); return ''
  }
  async function setMyPassword(password) {
    if (!user) return 'سجّل الدخول أولاً.'
    if (password.length < 6) return 'كلمة السر 6 أحرف على الأقل.'
    const salt = newSalt(); const passwordHash = await hashPassword(password, salt)
    setDb(prev => ({ ...prev, users: prev.users.map(u => u.id === user.id
      ? { ...u, salt, passwordHash } : u) }))
    setMsg('حُفظت كلمة سرك مشفرة في قاعدة البيانات.')
    setView('dashboard'); return ''
  }

  const addGrade = f => { if (!staff) return
    setDb(p => ({ ...p, grades: [...p.grades, { id: nextId(p.grades), studentId: +f.studentId,
      subject: clean(f.subject, 60), score: Math.max(0, +f.score || 0),
      maxScore: Math.max(1, +f.maxScore || 100), note: clean(f.note, 200), date: today() }] }))
    setMsg('أُضيفت العلامة.') }
  const addAttendance = f => { if (!staff) return
    const status = ['حاضر', 'غائب', 'متأخر'].includes(f.status) ? f.status : 'حاضر'
    setDb(p => ({ ...p, attendance: [...p.attendance, { id: nextId(p.attendance),
      studentId: +f.studentId, date: clean(f.date, 10), status }] }))
    setMsg('سُجّل الحضور.') }
  const addAnnouncement = f => { if (!staff) return
    setDb(p => ({ ...p, announcements: [...p.announcements, { id: nextId(p.announcements),
      author: user.name, title: clean(f.title, 120), body: clean(f.body, 1000), date: today() }] }))
    setMsg('نُشر الإعلان.') }
  const addMessage = f => { if (user?.role !== 'student') return
    setDb(p => ({ ...p, messages: [...p.messages, { id: nextId(p.messages), senderId: user.id,
      subject: clean(f.subject, 60), body: clean(f.body, 1000), reply: '', date: today() }] }))
    setMsg('أُرسل استفسارك، سيرد عليك الأساتذة هنا.') }
  const replyMessage = (id, reply) => { if (!staff) return
    setDb(p => ({ ...p, messages: p.messages.map(m => m.id === id ? { ...m, reply: clean(reply, 1000) } : m) }))
    setMsg('أُرسل الرد.') }
  const setRole = (id, role) => { if (user?.role !== 'principal') return
    if (!['student', 'teacher', 'principal'].includes(role)) return
    setDb(p => ({ ...p, users: p.users.map(u => u.id === id ? { ...u, role } : u) }))
    setMsg('حُدّث الدور.') }

  return (
    <>
      <header className="top">
        <a className="logo" href="#" onClick={e => { e.preventDefault(); setView('home') }}>مدرسة عمر المختار</a>
        <nav>
          <a href="#" onClick={e => { e.preventDefault(); setView('home') }}>الرئيسية</a>
          <a href="#" onClick={e => { e.preventDefault(); setView(user ? 'dashboard' : 'login') }}>لوحتي</a>
          {user
            ? <a href="#" onClick={e => { e.preventDefault(); setUser(null); setView('home') }}>خروج ({user.name})</a>
            : <a href="#" onClick={e => { e.preventDefault(); setView('login') }}>دخول</a>}
        </nav>
      </header>
      <main className="wrap">
        {msg && <p className="ok">{msg}</p>}
        {view === 'home' && <Home db={db} goLogin={() => setView('login')} />}
        {view === 'login' && !user && <Login onRegister={register} onLogin={login} />}
        {view === 'dashboard' && user && (
          <Dashboard db={db} user={user} students={students} staff={staff}
            addGrade={addGrade} addAttendance={addAttendance} addAnnouncement={addAnnouncement}
            addMessage={addMessage} replyMessage={replyMessage} setRole={setRole} setMyPassword={setMyPassword} />
        )}
      </main>
      <footer>مدرسة عمر المختار — مشروع مادة ويب 4 — إعداد الطالب حمزة الشهابي — إشراف م. عبد الله الحاج عمر</footer>
    </>
  )
}

function Home({ db, goLogin }) {
  return <>
    <section className="hero">
      <h1>علامات أبنائكم وحضورهم<br />بين أيديكم أولاً بأول</h1>
      <p>بوابة إلكترونية لمدرسة عمر المختار: الأساتذة يرفعون العلامات والحضور والغياب وينشرون الإعلانات،
      والأهل يتابعون وضع ابنهم في كل مادة ويرسلون استفساراتهم للإدارة والأساتذة.</p>
      <button className="btn" onClick={goLogin}>إنشاء حساب / تسجيل الدخول</button>
    </section>
    <section><h2>آخر إعلانات مدرسة عمر المختار</h2>
      {db.announcements.length === 0 && <p className="muted">لا إعلانات بعد.</p>}
      {[...db.announcements].reverse().slice(0, 5).map(a => (
        <article className="card" key={a.id}><h3>{a.title}</h3><p>{a.body}</p>
        <small>{a.author} — {a.date}</small></article>))}
    </section>
  </>
}

function Login({ onRegister, onLogin }) {
  const [mode, setMode] = useState('register')
  const [email, setEmail] = useState(''); const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState(''); const [err, setErr] = useState('')
  const registering = mode === 'register'
  return <section className="card" style={{ maxWidth: 480, margin: '40px auto' }}>
    <h1 style={{ textAlign: 'center' }}>{registering ? 'إنشاء حساب' : 'تسجيل الدخول'}</h1>
    <p className="muted" style={{ textAlign: 'center' }}>
      {registering ? 'الإيميل وكلمة السر فقط، دون أي بيانات إضافية.' : 'ادخل بالإيميل وكلمة السر اللذين أنشأت بهما حسابك.'}
    </p>
    {err && <p className="err">{err}</p>}
    <form className="form" onSubmit={async e => { e.preventDefault()
      if (registering && pw !== pw2) { setErr('كلمتا السر غير متطابقتين.'); return }
      setErr(registering ? await onRegister(email, pw) : await onLogin(email, pw)) }}>
      <label>الإيميل
        <input type="email" required autoComplete="email" dir="ltr" value={email}
          onChange={e => setEmail(e.target.value)} placeholder="name@example.com" /></label>
      <label>كلمة السر
        <input type="password" required minLength={6}
          autoComplete={registering ? 'new-password' : 'current-password'}
          value={pw} onChange={e => setPw(e.target.value)} /></label>
      {registering && <label>تأكيد كلمة السر
        <input type="password" required minLength={6} autoComplete="new-password"
          value={pw2} onChange={e => setPw2(e.target.value)} /></label>}
      <button className="btn" style={{ width: '100%', padding: '13px 30px', fontSize: 17 }}>
        {registering ? 'إنشاء الحساب' : 'تسجيل الدخول'}</button>
    </form>
    <p style={{ textAlign: 'center' }}>
      {registering ? 'عندك حساب؟ ' : 'ما عندك حساب؟ '}
      <a href="#" onClick={e => { e.preventDefault(); setErr(''); setMode(registering ? 'login' : 'register') }}>
        {registering ? 'سجّل الدخول' : 'أنشئ حساباً'}</a>
    </p>
    {registering && <p className="muted" style={{ textAlign: 'center' }}>
      أول حساب يُنشأ يكون حساب المدير، وبعده تُنشأ الحسابات بدور طالب ويرقّيها المدير.</p>}
  </section>
}

function Form({ fields, onSubmit, button }) {
  const [f, setF] = useState({})
  return <form className="form" onSubmit={e => { e.preventDefault(); onSubmit(f); e.target.reset(); setF({}) }}>
    {fields.map(([name, label, type = 'text', options]) => (
      <label key={name}>{label}
        {options
          ? <select required defaultValue="" onChange={e => setF({ ...f, [name]: e.target.value })}>
              <option value="" disabled>اختر…</option>
              {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          : type === 'textarea'
            ? <textarea required onChange={e => setF({ ...f, [name]: e.target.value })} />
            : <input type={type} required={name !== 'note'} defaultValue={name === 'maxScore' ? 100 : name === 'date' ? today() : ''}
                onChange={e => setF({ ...f, [name]: e.target.value })} />}
      </label>))}
    <button className="btn">{button}</button>
  </form>
}

function Dashboard({ db, user, students, staff, addGrade, addAttendance, addAnnouncement, addMessage, replyMessage, setRole, setMyPassword }) {
  const studentOptions = students.map(s => ({ value: s.id, label: `${s.name} (${s.email})` }))
  const names = Object.fromEntries(db.users.map(u => [u.id, u.name]))
  return <>
    <h1>أهلاً {user.name} <small>({roleAr[user.role]})</small></h1>

    {user.role === 'student' && <>
      <h2>علاماتي</h2>
      <table><thead><tr><th>المادة</th><th>العلامة</th><th>ملاحظة الأستاذ</th><th>التاريخ</th></tr></thead>
      <tbody>{db.grades.filter(g => g.studentId === user.id).reverse().map(g => (
        <tr key={g.id}><td>{g.subject}</td><td>{g.score} / {g.maxScore}</td><td>{g.note}</td><td>{g.date}</td></tr>))}</tbody></table>
      <h2>حضوري وغيابي</h2>
      <table><thead><tr><th>التاريخ</th><th>الحالة</th></tr></thead>
      <tbody>{db.attendance.filter(a => a.studentId === user.id).reverse().map(a => (
        <tr key={a.id}><td>{a.date}</td><td>{a.status}</td></tr>))}</tbody></table>
      <h2>استفسر عن وضعك</h2>
      <Form button="إرسال الاستفسار" onSubmit={addMessage}
        fields={[['subject', 'المادة'], ['body', 'رسالتك', 'textarea']]} />
      {db.messages.filter(m => m.senderId === user.id).reverse().map(m => (
        <article className="card" key={m.id}><h3>{m.subject}</h3><p>{m.body}</p>
        {m.reply ? <p className="ok">رد الأستاذ: {m.reply}</p> : <p className="muted">بانتظار الرد…</p>}</article>))}
    </>}

    {staff && <>
      <h2>رفع علامة طالب</h2>
      <Form button="حفظ العلامة" onSubmit={addGrade} fields={[
        ['studentId', 'الطالب', 'select', studentOptions], ['subject', 'المادة'],
        ['score', 'العلامة', 'number'], ['maxScore', 'من', 'number'], ['note', 'ملاحظة']]} />
      <h2>تسجيل حضور وغياب</h2>
      <Form button="حفظ الحضور" onSubmit={addAttendance} fields={[
        ['studentId', 'الطالب', 'select', studentOptions], ['date', 'التاريخ', 'date'],
        ['status', 'الحالة', 'select', ['حاضر', 'غائب', 'متأخر'].map(s => ({ value: s, label: s }))]]} />
      <h2>نشر إعلان</h2>
      <Form button="نشر الإعلان" onSubmit={addAnnouncement}
        fields={[['title', 'العنوان'], ['body', 'النص', 'textarea']]} />
      <h2>استفسارات الأهالي والطلاب</h2>
      {[...db.messages].reverse().map(m => (
        <article className="card" key={m.id}><h3>{m.subject} — {names[m.senderId]}</h3><p>{m.body}</p>
          {m.reply && <p className="ok">الرد: {m.reply}</p>}
          <Form button="إرسال الرد" onSubmit={f => replyMessage(m.id, f.reply)}
            fields={[['reply', 'ردك عن وضع الطالب في هذه المادة', 'textarea']]} />
        </article>))}
    </>}

    {user.role === 'principal' && <>
      <h2>إدارة الحسابات والأدوار</h2>
      <table><thead><tr><th>الاسم</th><th>البريد</th><th>الدور</th><th>تغيير</th></tr></thead>
      <tbody>{db.users.map(u => (
        <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{roleAr[u.role]}</td>
        <td><select defaultValue={u.role} onChange={e => setRole(u.id, e.target.value)}>
          <option value="student">طالب</option><option value="teacher">أستاذ</option><option value="principal">مدير</option>
        </select></td></tr>))}</tbody></table>
    </>}

    <h2>كلمة السر</h2>
    <p className="muted">غيّر كلمة سرك متى شئت، وتُحفظ مشفرة في قاعدة بيانات JSON.</p>
    <SetPassword onSave={setMyPassword} compact />
  </>
}

function SetPassword({ onSave, compact }) {
  const [pw, setPw] = useState(''); const [pw2, setPw2] = useState(''); const [err, setErr] = useState('')
  return <div className={compact ? '' : 'card'}>
    {err && <p className="err">{err}</p>}
    <form className="form" onSubmit={async e => { e.preventDefault()
      if (pw !== pw2) { setErr('كلمتا السر غير متطابقتين.'); return }
      setErr(await onSave(pw)) }}>
      <label>كلمة السر الجديدة<input type="password" required minLength={6} value={pw} onChange={e => setPw(e.target.value)} /></label>
      <label>تأكيد كلمة السر<input type="password" required minLength={6} value={pw2} onChange={e => setPw2(e.target.value)} /></label>
      <button className="btn">حفظ كلمة السر</button>
    </form>
  </div>
}
