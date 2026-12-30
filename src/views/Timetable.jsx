import { useState } from 'react'
import { Card, Empty, MiniForm, ConfirmDelete, Badge } from '../components/ui.jsx'
import { DAYS, PERIODS, sectionName, userById, subjectById, teachersOf, visibleStudents, teacherSectionIds, schoolDayIndex, nextId } from '../lib/util.js'

function Grid({ db, lessons, showSection }) {
  return (
    <div className="table-wrap">
      <table className="timetable">
        <thead>
          <tr><th>اليوم</th>{PERIODS.map(p => <th key={p}>الحصة {p}</th>)}</tr>
        </thead>
        <tbody>
          {DAYS.map((day, di) => (
            <tr key={day} className={di === schoolDayIndex() ? 'today-row' : ''}>
              <th>{day}{di === schoolDayIndex() ? ' • اليوم' : ''}</th>
              {PERIODS.map(p => {
                const l = lessons.find(x => x.day === di && x.period === p)
                return (
                  <td key={p} className="tt-cell">
                    {l ? (
                      <>
                        <div className="tt-subject">{subjectById(db, l.subjectId)?.icon} {subjectById(db, l.subjectId)?.name}</div>
                        <div className="tt-teacher">{showSection ? sectionName(db, l.sectionId) : userById(db, l.teacherId)?.name}</div>
                      </>
                    ) : <span className="muted">—</span>}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Timetable({ db, user, update, notify }) {
  const mine = visibleStudents(db, user)
  const defaultSection =
    user.role === 'student' ? user.sectionId
    : user.role === 'parent' ? mine[0]?.sectionId
    : user.role === 'teacher' ? teacherSectionIds(db, user.id)[0]
    : db.sections[0]?.id
  const [mode, setMode] = useState(user.role === 'teacher' ? 'teacher' : 'section')
  const [sectionId, setSectionId] = useState(defaultSection || '')
  const [teacherId, setTeacherId] = useState(user.role === 'teacher' ? user.id : teachersOf(db)[0]?.id || '')
  const canEdit = user.role === 'principal'

  const lessons = mode === 'section'
    ? db.timetable.filter(l => l.sectionId === +sectionId)
    : db.timetable.filter(l => l.teacherId === +teacherId)

  const addLesson = v => {
    const day = +v.day, period = +v.period
    const secConflict = db.timetable.find(l => l.sectionId === +v.sectionId && l.day === day && l.period === period)
    if (secConflict) return `تعارض: شعبة ${sectionName(db, +v.sectionId)} عندها حصة ${subjectById(db, secConflict.subjectId)?.name} يوم ${DAYS[day]} الحصة ${period}.`
    const teaConflict = db.timetable.find(l => l.teacherId === +v.teacherId && l.day === day && l.period === period)
    if (teaConflict) return `تعارض: المعلّم ${userById(db, +v.teacherId)?.name} مشغول مع شعبة ${sectionName(db, teaConflict.sectionId)} يوم ${DAYS[day]} الحصة ${period}.`
    update(d => d.timetable.push({ id: nextId(d.timetable), sectionId: +v.sectionId, day, period, subjectId: +v.subjectId, teacherId: +v.teacherId }))
    notify('أُضيفت الحصة إلى الجدول.'); return ''
  }

  const todayLessons = (user.role === 'student' || user.role === 'parent')
    ? db.timetable.filter(l => l.sectionId === +(sectionId || 0) && l.day === schoolDayIndex()).sort((a, b) => a.period - b.period)
    : []

  return (
    <div>
      <h2 className="page-title">🗓️ الجدول الأسبوعي</h2>
      <p className="page-sub">جدول لكل شعبة ولكل معلّم، مع منع تعارض المعلّم أو الشعبة في الحصة نفسها.</p>

      {(user.role === 'student' || user.role === 'parent') && (
        <Card title={`📌 جدول اليوم — ${DAYS[schoolDayIndex()]}`}>
          {mine.length > 1 && (
            <div className="chips">
              {mine.map(st => (
                <button key={st.id} className={`chip ${+sectionId === st.sectionId ? 'active' : ''}`}
                  onClick={() => setSectionId(st.sectionId)}>{st.name}</button>
              ))}
            </div>
          )}
          {todayLessons.length ? todayLessons.map(l => (
            <div key={l.id} className="ann-item">
              <Badge tone="blue">الحصة {l.period}</Badge>{' '}
              <strong>{subjectById(db, l.subjectId)?.icon} {subjectById(db, l.subjectId)?.name}</strong>
              {' '}— {userById(db, l.teacherId)?.name}
            </div>
          )) : <Empty text="لا حصص اليوم في هذا الجدول." />}
        </Card>
      )}

      <Card>
        <div className="chips">
          <button className={`chip ${mode === 'section' ? 'active' : ''}`} onClick={() => setMode('section')}>جدول شعبة</button>
          {(user.role === 'principal' || user.role === 'teacher') && (
            <button className={`chip ${mode === 'teacher' ? 'active' : ''}`} onClick={() => setMode('teacher')}>جدول معلّم</button>
          )}
        </div>
        {mode === 'section' ? (
          <label className="field"><span>الشعبة</span>
            <select value={sectionId} onChange={e => setSectionId(e.target.value)}>
              {db.sections.map(s => <option key={s.id} value={s.id}>{sectionName(db, s.id)}</option>)}
            </select>
          </label>
        ) : (
          <label className="field"><span>المعلّم</span>
            <select value={teacherId} onChange={e => setTeacherId(e.target.value)} disabled={user.role === 'teacher'}>
              {teachersOf(db).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
        )}
        {lessons.length || db.sections.length
          ? <Grid db={db} lessons={lessons} showSection={mode === 'teacher'} />
          : <Empty text="لا شعب بعد. أنشئ الهيكل أولاً." />}
      </Card>

      {canEdit && (
        <Card title="➕ إضافة حصة">
          <MiniForm submitLabel="إضافة الحصة" onSubmit={addLesson} fields={[
            { name: 'sectionId', label: 'الشعبة', type: 'select', placeholder: 'اختر الشعبة', required: true, options: db.sections.map(s => ({ value: s.id, label: sectionName(db, s.id) })) },
            { name: 'day', label: 'اليوم', type: 'select', required: true, options: DAYS.map((d, i) => ({ value: i, label: d })) },
            { name: 'period', label: 'الحصة', type: 'select', required: true, options: PERIODS.map(p => ({ value: p, label: `الحصة ${p}` })) },
            { name: 'subjectId', label: 'المادة', type: 'select', placeholder: 'اختر المادة', required: true, options: db.subjects.map(s => ({ value: s.id, label: `${s.icon} ${s.name}` })) },
            { name: 'teacherId', label: 'المعلّم', type: 'select', placeholder: 'اختر المعلّم', required: true, options: teachersOf(db).map(t => ({ value: t.id, label: t.name })) },
          ]} />
          {lessons.length > 0 && (
            <>
              <h4>حصص المعروض حالياً</h4>
              {[...lessons].sort((a, b) => a.day - b.day || a.period - b.period).map(l => (
                <div key={l.id} className="ann-item">
                  {DAYS[l.day]} • الحصة {l.period} • {subjectById(db, l.subjectId)?.name} • {sectionName(db, l.sectionId)} • {userById(db, l.teacherId)?.name}
                  <div className="row-actions">
                    <ConfirmDelete onDelete={() => update(d => { d.timetable = d.timetable.filter(x => x.id !== l.id) })} />
                  </div>
                </div>
              ))}
            </>
          )}
        </Card>
      )}
    </div>
  )
}
