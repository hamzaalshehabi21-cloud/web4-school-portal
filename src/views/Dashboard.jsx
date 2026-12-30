import { Card, Stat, Empty, Badge } from '../components/ui.jsx'
import { studentsOf, teachersOf, sectionName, userById, announcementVisible, audienceAr, today, money, visibleStudents } from '../lib/util.js'
import { honorBoard, sectionStats, fmt, arNum, overallAverage, attendanceRate, homeworkRate, behaviorPoints, studentFees, rankOf } from '../lib/calc.js'

const MEDALS = ['🥇', '🥈', '🥉']

export function AnnouncementsList({ db, user, limit = 5 }) {
  const list = db.announcements
    .filter(a => announcementVisible(db, user, a))
    .sort((a, b) => (b.pinned - a.pinned) || String(b.date).localeCompare(String(a.date)))
    .slice(0, limit)
  if (!list.length) return <Empty text="لا إعلانات بعد." />
  return (
    <div>
      {list.map(a => (
        <article key={a.id} className={`ann-item ${a.pinned ? 'pinned' : ''}`}>
          <strong>{a.pinned ? '📌 ' : ''}{a.title}</strong>
          <p>{a.body}</p>
          <p className="small muted">
            {userById(db, a.authorId)?.name || 'الإدارة'} • {a.date} • <Badge tone="blue">{audienceAr(db, a)}</Badge>
          </p>
        </article>
      ))}
    </div>
  )
}

export default function Dashboard({ db, user, go }) {
  const students = studentsOf(db)
  const mine = visibleStudents(db, user)
  const todayAtt = db.attendance.filter(a => a.date === today())
  const presentToday = todayAtt.filter(a => a.status === 'حاضر' || a.status === 'متأخر').length
  const unpaid = db.invoices.reduce((sum, inv) => {
    const paid = db.payments.filter(p => p.invoiceId === inv.id).reduce((s, p) => s + p.amount, 0)
    return sum + Math.max(0, inv.amount - (inv.discount || 0) - paid)
  }, 0)
  const pending = db.users.filter(u => u.status === 'pending').length
  const honor = honorBoard(db)
  const sectionRows = db.sections
    .map(s => ({ section: s, stats: sectionStats(db, s.id) }))
    .sort((a, b) => (b.stats.overall ?? -1) - (a.stats.overall ?? -1))
  const avgAtt = students.length
    ? students.reduce((s, st) => s + (attendanceRate(db, st.id) ?? 0), 0) / students.length
    : null
  const openHomework = db.homework.filter(h => h.dueDate >= today()).length

  return (
    <div>
      <h2 className="page-title">🏫 أهلاً بك — {db.school.name}</h2>
      <p className="page-sub">
        {db.school.term} • متوسط الحضور {avgAtt === null ? '—' : `${arNum(fmt(avgAtt))}٪`} • {arNum(openHomework)} واجبات قائمة
      </p>

      {user.role === 'principal' && (
        <div className="stat-grid">
          <Stat icon="🎒" value={arNum(students.length)} label="الطلاب" />
          <Stat icon="👩‍🏫" value={arNum(teachersOf(db).length)} label="المعلّمون" />
          <Stat icon="🏫" value={arNum(db.sections.length)} label="الشعب" />
          <Stat icon="✅" value={arNum(presentToday)} label="دخلوا اليوم" />
          <Stat icon="💳" value={money(unpaid)} label="مستحقات غير مدفوعة" />
          <Stat icon="📨" value={arNum(pending)} label="طلبات انضمام" />
        </div>
      )}
      {user.role === 'teacher' && (
        <div className="stat-grid">
          <Stat icon="🎒" value={arNum(mine.length)} label="طلابي" />
          <Stat icon="📚" value={arNum(openHomework)} label="واجبات قائمة" />
          <Stat icon="✅" value={avgAtt === null ? '—' : `${arNum(fmt(avgAtt))}٪`} label="متوسط الحضور" />
        </div>
      )}

      {(user.role === 'student' || user.role === 'parent') && (
        <div className="grid-2">
          {mine.map(st => (
            <Card key={st.id} title={`${st.avatar || '🎒'} ${st.name} — ${sectionName(db, st.sectionId)}`}>
              <p>المعدل العام: <strong>{fmt(overallAverage(db, st.id))}</strong>
                {' '}• الترتيب في الشعبة: <strong>{rankOf(db, st.id, 'section')?.rank ?? '—'}</strong>
                {' '}• في المدرسة: <strong>{rankOf(db, st.id, 'school')?.rank ?? '—'}</strong></p>
              <p>الحضور: <strong>{fmt(attendanceRate(db, st.id))}٪</strong>
                {' '}• الواجبات: <strong>{fmt(homeworkRate(db, st.id))}٪</strong>
                {' '}• نقاط السلوك: <strong>{behaviorPoints(db, st.id)}</strong></p>
              <p>المستحقات المتبقية: <strong>{money(studentFees(db, st.id).remaining)}</strong></p>
              <div className="row-actions">
                <button className="btn small" onClick={() => go('results')}>النتائج</button>
                <button className="btn small ghost" onClick={() => go('timetable')}>جدول اليوم</button>
                <button className="btn small ghost" onClick={() => go('homework')}>الواجبات</button>
              </div>
            </Card>
          ))}
          {!mine.length && <Card><Empty text="لا يوجد طالب مرتبط بحسابك بعد. راجع إدارة المدرسة." /></Card>}
        </div>
      )}

      <Card title="🏆 لوحة التتويج">
        {honor.top.length ? (
          <>
            <div className="honor-grid">
              {honor.top.map((t, i) => (
                <div key={t.student.id} className="honor-card">
                  <div className="medal">{MEDALS[i]}</div>
                  <div className="avatar">{t.student.avatar || '🎒'}</div>
                  <strong>{t.student.name}</strong>
                  <div className="small muted">{sectionName(db, t.student.sectionId)}</div>
                  <Badge tone="amber">{fmt(t.overall)} شامل</Badge>
                </div>
              ))}
            </div>
            <div className="star-row">
              {honor.attendanceStar && <span>✅ نجم الحضور: {honor.attendanceStar.student.avatar} <strong>{honor.attendanceStar.student.name}</strong> — {fmt(honor.attendanceStar.value)}٪</span>}
              {honor.behaviorStar && <span>⭐ نجم السلوك: {honor.behaviorStar.student.avatar} <strong>{honor.behaviorStar.student.name}</strong> — {honor.behaviorStar.value > 0 ? '+' : ''}{honor.behaviorStar.value}</span>}
              {honor.homeworkStar && <span>📚 نجم الواجبات: {honor.homeworkStar.student.avatar} <strong>{honor.homeworkStar.student.name}</strong> — {fmt(honor.homeworkStar.value)}٪</span>}
            </div>
          </>
        ) : <Empty text="ستظهر لوحة التتويج بعد إدخال العلامات." />}
      </Card>

      <Card title="🎓 الصفوف المتميّزة">
        <p className="small muted">الدرجة الشاملة للشعبة = النتائج ٥٠٪ + الحضور ٢٠٪ + الواجبات ٢٠٪ + السلوك ١٠٪ — تُحسب لحظياً من البيانات.</p>
        {sectionRows.length ? (
          <div className="table-wrap"><table>
            <thead><tr><th>#</th><th>الشعبة</th><th>👨‍🎓</th><th>🏅 الشامل</th><th>📈 النتائج</th><th>✅ الحضور</th><th>📚 الواجبات</th><th>⭐ السلوك</th></tr></thead>
            <tbody>
              {sectionRows.map(({ section, stats }, i) => (
                <tr key={section.id}>
                  <td>{MEDALS[i] || arNum(i + 1)}</td>
                  <td><strong>{sectionName(db, section.id)}</strong></td>
                  <td>{arNum(stats.students)}</td>
                  <td><strong>{fmt(stats.overall)}</strong></td>
                  <td>{fmt(stats.results)}٪</td>
                  <td>{fmt(stats.attendance)}٪</td>
                  <td>{fmt(stats.homework)}٪</td>
                  <td>{stats.behavior === null ? '—' : `${stats.behavior > 0 ? '+' : ''}${Math.round(stats.behavior)}`}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        ) : <Empty />}
      </Card>

      <div className="grid-2">
        <Card title="📢 آخر الإعلانات">
          <AnnouncementsList db={db} user={user} />
        </Card>
        {user.role === 'principal' && <Card title="🔑 كود المدرسة والانضمام">
          <p>كود مدرستنا: <strong dir="ltr">{db.school.code}</strong></p>
          <p className="small muted">
            يكتبه المعلّمون والطلاب وأولياء الأمور عند إنشاء الحساب، ثم توافق الإدارة على طلباتهم
            من قسم «الهيكل والمستخدمون». لا يرى كل شخص إلا ما يخصّه: المعلّم شعبه، وولي الأمر أبناءه.
          </p>
          {user.role === 'principal' && pending > 0 && (
            <button className="btn primary small" onClick={() => go('structure')}>
              مراجعة {arNum(pending)} طلب انضمام
            </button>
          )}
        </Card>}
      </div>
    </div>
  )
}
