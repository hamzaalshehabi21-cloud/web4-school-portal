import { useState } from 'react'
import { Card, Empty, Badge } from '../components/ui.jsx'
import { today, sectionName, visibleStudents, teacherSectionIds, nextId, studentsOf } from '../lib/util.js'
import { attendanceRate, fmt } from '../lib/calc.js'

const STATUSES = ['حاضر', 'غائب', 'متأخر', 'بعذر']
const TONE = { حاضر: 'green', غائب: 'red', متأخر: 'amber', بعذر: 'blue' }
const SEL = { حاضر: 'sel-present', غائب: 'sel-absent', متأخر: 'sel-late', بعذر: 'sel-excused' }

export default function Attendance({ db, user, update, notify }) {
  const staff = user.role === 'principal' || user.role === 'teacher'
  const mySections = user.role === 'teacher'
    ? db.sections.filter(s => teacherSectionIds(db, user.id).includes(s.id))
    : db.sections
  const [sectionId, setSectionId] = useState(mySections[0]?.id || '')
  const [date, setDate] = useState(today())
  const mine = visibleStudents(db, user)

  const sectionStudents = studentsOf(db).filter(s => s.sectionId === +sectionId)
  const statusOf = studentId => db.attendance.find(a => a.studentId === studentId && a.date === date)?.status

  const setStatus = (studentId, status) => {
    update(d => {
      const row = d.attendance.find(a => a.studentId === studentId && a.date === date)
      if (row) row.status = status
      else d.attendance.push({ id: nextId(d.attendance), studentId, date, status })
    })
  }
  const markAll = status => {
    update(d => {
      sectionStudents.forEach(st => {
        const row = d.attendance.find(a => a.studentId === st.id && a.date === date)
        if (row) row.status = status
        else d.attendance.push({ id: nextId(d.attendance), studentId: st.id, date, status })
      })
    })
    notify(`سُجّل كل طلاب الشعبة: ${status} بتاريخ ${date}.`)
  }

  return (
    <div>
      <h2 className="page-title">✅ الحضور والغياب</h2>
      <p className="page-sub">تحضير جماعي للشعبة بشاشة واحدة: حاضر، غائب، متأخر، بعذر — ونسبة حضور لكل طالب.</p>

      {staff && (
        <Card title="تحضير شعبة">
          <div className="form-grid">
            <label className="field"><span>الشعبة</span>
              <select value={sectionId} onChange={e => setSectionId(e.target.value)}>
                {mySections.map(s => <option key={s.id} value={s.id}>{sectionName(db, s.id)}</option>)}
              </select>
            </label>
            <label className="field"><span>التاريخ</span>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </label>
          </div>
          <div className="row-actions">
            <button className="btn primary small" onClick={() => markAll('حاضر')}>الكل حاضر</button>
            <span className="small muted">
              سُجّل {sectionStudents.filter(s => statusOf(s.id)).length} من {sectionStudents.length} في هذا اليوم
            </span>
          </div>
          {sectionStudents.length ? (
            <div className="att-grid">
              {sectionStudents.map(st => (
                <div key={st.id} className="att-student">
                  <div><span className="avatar">{st.avatar || '🎒'}</span> <strong>{st.name}</strong></div>
                  <div className="small muted">نسبة حضوره: {fmt(attendanceRate(db, st.id))}٪</div>
                  <div className="att-btns">
                    {STATUSES.map(s => (
                      <button key={s} type="button" className={statusOf(st.id) === s ? SEL[s] : ''}
                        onClick={() => setStatus(st.id, s)}>{s}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : <Empty text="لا طلاب في هذه الشعبة." />}
        </Card>
      )}

      <Card title={staff ? 'سجل الحضور' : 'حضوري'}>
        {mine.map(st => {
          const rows = db.attendance.filter(a => a.studentId === st.id)
            .sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 15)
          return (
            <div key={st.id} className="ann-item">
              <strong>{st.avatar} {st.name}</strong> — {sectionName(db, st.sectionId)} •
              نسبة الحضور: <strong>{fmt(attendanceRate(db, st.id))}٪</strong>
              <div className="chips">
                {rows.map(r => (
                  <span key={r.id} className="chip">{r.date} <Badge tone={TONE[r.status]}>{r.status}</Badge></span>
                ))}
                {!rows.length && <span className="muted small">لا سجلات بعد.</span>}
              </div>
            </div>
          )
        })}
        {!mine.length && <Empty />}
      </Card>
    </div>
  )
}
