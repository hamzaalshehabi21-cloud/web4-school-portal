import { useState } from 'react'
import { Card, Empty, Badge, MiniForm, SearchBar, ConfirmDelete } from '../components/ui.jsx'
import { clean, nextId, today, sectionName, userById, subjectById, visibleStudents, studentsOf } from '../lib/util.js'
import { subjectAverage, overallAverage, rankOf, fmt } from '../lib/calc.js'

const TYPES = ['مذاكرة', 'امتحان', 'نشاط', 'وظيفة']

function Report({ db, student }) {
  const overall = overallAverage(db, student.id)
  const sectionPeers = studentsOf(db).filter(s => s.sectionId === student.sectionId)
  return (
    <div className="print-sheet">
      <h3>📄 كشف درجات — {db.school.name}</h3>
      <p>
        الطالب: <strong>{student.avatar} {student.name}</strong> • الشعبة: {sectionName(db, student.sectionId)} •
        {' '}{db.school.term} • التاريخ: {today()}
      </p>
      <div className="table-wrap"><table>
        <thead><tr><th>المادة</th><th>التقييمات</th><th>معدل المادة</th><th>متوسط الشعبة</th></tr></thead>
        <tbody>
          {db.subjects.map(sub => {
            const avg = subjectAverage(db, student.id, sub.id)
            const peerAvgs = sectionPeers.map(s => subjectAverage(db, s.id, sub.id)).filter(v => v !== null)
            const peerAvg = peerAvgs.length ? peerAvgs.reduce((a, b) => a + b, 0) / peerAvgs.length : null
            const count = db.grades.filter(g => g.studentId === student.id && g.subjectId === sub.id).length
            return (
              <tr key={sub.id}>
                <td>{sub.icon} {sub.name}</td>
                <td>{count}</td>
                <td><strong>{fmt(avg)}</strong></td>
                <td>{fmt(peerAvg)}</td>
              </tr>
            )
          })}
        </tbody>
      </table></div>
      <p>
        المعدل العام: <strong>{fmt(overall)}</strong> •
        الترتيب في الشعبة: <strong>{rankOf(db, student.id, 'section')?.rank ?? '—'}</strong> من {rankOf(db, student.id, 'section')?.total ?? '—'} •
        في الصف: <strong>{rankOf(db, student.id, 'grade')?.rank ?? '—'}</strong> •
        في المدرسة: <strong>{rankOf(db, student.id, 'school')?.rank ?? '—'}</strong>
      </p>
      <p className="small muted">معدل المادة = مجموع (العلامة ÷ العظمى × الوزن) ÷ مجموع الأوزان × ١٠٠. المعدل العام متوسط معدلات المواد.</p>
      <button className="btn primary small no-print" onClick={() => window.print()}>🖨️ طباعة الكشف</button>
    </div>
  )
}

export default function Results({ db, user, update, notify }) {
  const mine = visibleStudents(db, user)
  const staff = user.role === 'principal' || user.role === 'teacher'
  const [q, setQ] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('')
  const [reportStudentId, setReportStudentId] = useState(mine[0]?.id || '')
  const [editGrade, setEditGrade] = useState(null)

  const grades = db.grades
    .filter(g => mine.some(s => s.id === g.studentId))
    .filter(g => !subjectFilter || g.subjectId === +subjectFilter)
    .filter(g => (userById(db, g.studentId)?.name || '').includes(q))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))

  const saveGrade = v => {
    const score = +v.score, maxScore = +v.maxScore || 100
    if (!v.studentId || !v.subjectId) return 'اختر الطالب والمادة.'
    if (!(score >= 0) || score > maxScore) return 'العلامة يجب أن تكون بين صفر والعلامة العظمى.'
    const row = {
      studentId: +v.studentId, subjectId: +v.subjectId, type: TYPES.includes(v.type) ? v.type : 'مذاكرة',
      title: clean(v.title, 80), score, maxScore, weight: Math.max(1, +v.weight || 1),
      note: clean(v.note, 200), date: v.date || today(), teacherId: user.id,
    }
    if (editGrade) {
      update(d => { Object.assign(d.grades.find(g => g.id === editGrade.id), row) })
      setEditGrade(null); notify('حُدّثت العلامة وتحرّك المعدل والترتيب.')
    } else {
      update(d => d.grades.push({ id: nextId(d.grades), ...row }))
      notify('أُضيفت العلامة وتحرّك المعدل والترتيب.')
    }
    return ''
  }

  const reportStudent = mine.find(s => s.id === +reportStudentId) || mine[0]

  return (
    <div>
      <h2 className="page-title">📝 النتائج والترتيب</h2>
      <p className="page-sub">اختبارات بأوزان، ومعدل لكل مادة، وترتيب في الشعبة والصف والمدرسة — كلها محسوبة من العلامات.</p>

      {staff && (
        <Card title={editGrade ? '✏️ تعديل علامة' : '➕ إدخال علامة'}>
          <MiniForm
            key={editGrade?.id || 'new'}
            initial={editGrade ? { ...editGrade } : { type: 'مذاكرة', maxScore: 100, weight: 1, date: today() }}
            submitLabel={editGrade ? 'حفظ التعديل' : 'إضافة العلامة'}
            onCancel={editGrade ? () => setEditGrade(null) : undefined}
            onSubmit={saveGrade}
            fields={[
              { name: 'studentId', label: 'الطالب', type: 'select', placeholder: 'اختر الطالب', required: true, options: mine.map(s => ({ value: s.id, label: `${s.name} (${sectionName(db, s.sectionId)})` })) },
              { name: 'subjectId', label: 'المادة', type: 'select', placeholder: 'اختر المادة', required: true, options: db.subjects.map(s => ({ value: s.id, label: `${s.icon} ${s.name}` })) },
              { name: 'type', label: 'نوع التقييم', type: 'select', options: TYPES.map(t => ({ value: t, label: t })) },
              { name: 'title', label: 'عنوان التقييم', placeholder: 'مثال: مذاكرة الوحدة الأولى' },
              { name: 'score', label: 'العلامة', type: 'number', min: 0, required: true },
              { name: 'maxScore', label: 'العلامة العظمى', type: 'number', min: 1, required: true },
              { name: 'weight', label: 'الوزن', type: 'number', min: 1, required: true },
              { name: 'date', label: 'التاريخ', type: 'date' },
              { name: 'note', label: 'ملاحظة', placeholder: 'اختيارية' },
            ]}
          />
        </Card>
      )}

      <Card title="📄 كشف الدرجات">
        {mine.length > 1 && (
          <label className="field"><span>الطالب</span>
            <select value={reportStudent?.id || ''} onChange={e => setReportStudentId(e.target.value)}>
              {mine.map(s => <option key={s.id} value={s.id}>{s.name} ({sectionName(db, s.sectionId)})</option>)}
            </select>
          </label>
        )}
        {reportStudent ? <Report db={db} student={reportStudent} /> : <Empty text="لا طلاب ضمن صلاحيتك بعد." />}
      </Card>

      <Card title="سجل العلامات">
        <div className="search-bar">
          <SearchBar value={q} onChange={setQ} placeholder="ابحث باسم الطالب" />
          <select value={subjectFilter} onChange={e => setSubjectFilter(e.target.value)}>
            <option value="">كل المواد</option>
            {db.subjects.map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
          </select>
        </div>
        {grades.length ? (
          <div className="table-wrap"><table>
            <thead><tr><th>الطالب</th><th>المادة</th><th>التقييم</th><th>العلامة</th><th>الوزن</th><th>التاريخ</th>{staff && <th></th>}</tr></thead>
            <tbody>
              {grades.slice(0, 80).map(g => (
                <tr key={g.id}>
                  <td>{userById(db, g.studentId)?.name}</td>
                  <td>{subjectById(db, g.subjectId)?.icon} {subjectById(db, g.subjectId)?.name}</td>
                  <td><Badge tone="blue">{g.type}</Badge> {g.title}</td>
                  <td><strong>{g.score}</strong> / {g.maxScore}</td>
                  <td>{g.weight}</td>
                  <td>{g.date}</td>
                  {staff && (
                    <td><div className="row-actions">
                      <button className="btn small ghost" onClick={() => setEditGrade(g)}>تعديل</button>
                      <ConfirmDelete onDelete={() => update(d => { d.grades = d.grades.filter(x => x.id !== g.id) })} />
                    </div></td>
                  )}
                </tr>
              ))}
            </tbody>
          </table></div>
        ) : <Empty text="لا علامات مطابقة." />}
      </Card>
    </div>
  )
}
