import { useState } from 'react'
import { Card } from '../components/ui.jsx'
import { AnnouncementsList } from './Dashboard.jsx'

export function Landing({ db, exploreAs, goAuth }) {
  const features = [
    ['🗓️', 'جداول بلا تعارض', 'جدول أسبوعي لكل شعبة ومعلّم، ويُمنع تعارض الحصص، وجدول اليوم للطالب والأهل.'],
    ['📝', 'نتائج وترتيب', 'اختبارات بأوزان ومعدل لكل مادة وترتيب في الشعبة والصف والمدرسة وكشف قابل للطباعة.'],
    ['🏆', 'لوحة تتويج', 'أوائل المدرسة ونجوم الحضور والسلوك والواجبات، وصفوف متميزة تُحسب من البيانات.'],
    ['✅', 'حضور وواجبات', 'تحضير جماعي للشعبة بشاشة واحدة، وواجبات بمواعيد ونسب إنجاز.'],
    ['💳', 'رسوم وفواتير', 'بنود رسوم وفواتير لشعبة كاملة ودفعات وإيصالات مطبوعة ونسبة تحصيل.'],
    ['👨‍👩‍👧', 'دور لكل شخص', 'المدير والمعلّم والطالب وولي الأمر، وكلٌّ يرى ما يخصّه فقط.'],
  ]
  return (
    <div>
      <section className="hero">
        <div className="hero-card">
          <h1>🏫 مدرستك كلّها… في بوابة واحدة</h1>
          <p>
            نظّم الصفوف والشعب والمواد والجداول، وأدخل الدرجات فيظهر معدل كل طالب وترتيبه،
            وتابع الحضور والواجبات والسلوك والرسوم، وأعلن لمن تريد بالضبط.
          </p>
          <p><strong>👀 جرّب قبل أن تسجّل:</strong> استكشف مدرسة تجريبية مليئة بالبيانات دون حساب.</p>
          <div className="role-grid">
            <button onClick={() => exploreAs('principal')}>🧑‍💼 استكشف كمدير</button>
            <button onClick={() => exploreAs('teacher')}>👩‍🏫 استكشف كمعلّم</button>
            <button onClick={() => exploreAs('student')}>🎒 استكشف كطالب</button>
            <button onClick={() => exploreAs('parent')}>👨‍👩‍👧 استكشف كولي أمر</button>
          </div>
          <div className="row-actions">
            <button className="btn primary" onClick={goAuth}>تسجيل الدخول / إنشاء حساب</button>
          </div>
          <p className="small muted">حسابات تجريبية جاهزة أيضاً: principal@omar.school وكلمة السر 123456 (وبالمثل teacher1 وstudent1 وparent1).</p>
        </div>
      </section>
      <h2 className="page-title">كل ما تديره المدرسة… في مكان واحد</h2>
      <div className="feature-grid">
        {features.map(([icon, title, body]) => (
          <div key={title} className="feature-card">
            <div className="feature-icon">{icon}</div>
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        ))}
      </div>
      <div className="grid-2">
        <Card title="📢 آخر إعلانات المدرسة">
          <AnnouncementsList db={db} user={null} limit={3} />
        </Card>
        <Card title="🔑 كيف تنضم؟">
          <p>١. أنشئ حسابك بالإيميل وكلمة سر تختارها، واختر دورك.</p>
          <p>٢. اكتب كود المدرسة الذي تعطيك إياه الإدارة.</p>
          <p>٣. توافق الإدارة على طلبك وتربطك بشعبتك أو بأبنائك، فلا ترى إلا ما يخصّك.</p>
          <button className="btn primary small" onClick={goAuth}>إنشاء حساب</button>
        </Card>
      </div>
    </div>
  )
}

export function Auth({ onLogin, onRegister, exploreAs, resetDemo, startEmpty }) {
  const [tab, setTab] = useState('login')
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '', role: 'student', code: '' })
  const [err, setErr] = useState('')
  const set = (k, v) => setF(p => ({ ...p, [k]: v }))
  const submit = async e => {
    e.preventDefault()
    const r = tab === 'login' ? await onLogin(f) : await onRegister(f)
    setErr(r || '')
  }
  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h2 className="page-title">🏫 بوابة مدرسة عمر المختار</h2>
        <div className="tabs">
          <button className={tab === 'login' ? 'active' : ''} onClick={() => setTab('login')}>تسجيل الدخول</button>
          <button className={tab === 'register' ? 'active' : ''} onClick={() => setTab('register')}>إنشاء حساب</button>
        </div>
        <form className="form-grid" onSubmit={submit}>
          {tab === 'register' && (
            <>
              <label className="field"><span>الاسم الكامل</span>
                <input value={f.name} onChange={e => set('name', e.target.value)} required /></label>
              <label className="field"><span>أنا…</span>
                <select value={f.role} onChange={e => set('role', e.target.value)}>
                  <option value="student">طالب</option>
                  <option value="teacher">معلّم</option>
                  <option value="parent">ولي أمر</option>
                </select></label>
              <label className="field"><span>كود المدرسة</span>
                <input value={f.code} onChange={e => set('code', e.target.value)} placeholder="مثال: OMAR2026" dir="ltr" /></label>
            </>
          )}
          <label className="field"><span>البريد الإلكتروني</span>
            <input type="email" value={f.email} onChange={e => set('email', e.target.value)} required dir="ltr"
              placeholder="principal@omar.school" /></label>
          <label className="field"><span>كلمة السر</span>
            <input type="password" value={f.password} onChange={e => set('password', e.target.value)} required dir="ltr" /></label>
          {tab === 'register' && (
            <label className="field"><span>تأكيد كلمة السر</span>
              <input type="password" value={f.confirm} onChange={e => set('confirm', e.target.value)} required dir="ltr" /></label>
          )}
          {err && <p className="alert-err">{err}</p>}
          <button className="btn primary" type="submit">{tab === 'login' ? 'دخول' : 'إنشاء الحساب وطلب الانضمام'}</button>
        </form>
        <p className="small muted">
          للتجربة: principal@omar.school / teacher1@omar.school / student1@omar.school / parent1@omar.school — كلمة السر 123456.
          كلمات السر تُحفظ مملّحة ومجزّأة SHA-256، لا كنص عادي.
        </p>
        <h3>👀 أو استكشف دون حساب</h3>
        <div className="role-grid">
          <button onClick={() => exploreAs('principal')}>🧑‍💼 كمدير</button>
          <button onClick={() => exploreAs('teacher')}>👩‍🏫 كمعلّم</button>
          <button onClick={() => exploreAs('student')}>🎒 كطالب</button>
          <button onClick={() => exploreAs('parent')}>👨‍👩‍👧 كولي أمر</button>
        </div>
        <div className="row-actions">
          <button className="btn ghost small" onClick={resetDemo}>↺ استعادة البيانات التجريبية</button>
          <button className="btn ghost small" onClick={startEmpty}>بدء من الصفر (مدرسة فارغة)</button>
        </div>
      </div>
    </div>
  )
}
