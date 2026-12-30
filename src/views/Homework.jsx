import { useState } from 'react'
import { Card, Empty, Badge, MiniForm, ConfirmDelete } from '../components/ui.jsx'
import { clean, nextId, today, sectionName, subjectById, userById, visibleStudents, teacherSectionIds, studentsOf } from '../lib/util.js'
import { homeworkRate, fmt } from '../lib/calc.js'

export default function Homework({ db, user, update, notify }) {
  const staff = user.role === 'principal' || user.role === 'teacher'
  const [edit, setEdit] = useState(null)
  const mySections = user.role === 'teacher'
    ? db.sections.filter(s => teacherSectionIds(db, user.id).includes(s.id))
    : db.sections
  const mine = visibleStudents(db, user)

  const relevant = db.homework.filter(h => {
    if (user.role === 'principal') return true
    if (user.role === 'teacher') return teacherSectionIds(db, user.id).includes(h.sectionId)
    return mine.some(s => s.sectionId === h.sectionId)
  }).sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)))

  const save = v => {
    if (!v.sectionId || !v.subjectId || !clean(v.title)) return 'اختر الشعبة والمادة واكتب عنوان الواجب.'
    const row = {
      sectionId: +v.sectionId, subjectId: +v.subjectId, teacherId: user.id,
      title: clean(v.title, 120), details: clean(v.details, 500), dueDate: v.dueDate || today(),
    }
    if (edit) { update(d => Object.assign(d.homework.find(h => h.id === edit.id), row)); setEdit(null); notify('حُدّث الواجب.') }
    else { update(d => d.homework.push({ id: nextId(d.homework), ...row, doneBy: [] })); notify('نُشر الواجب للشعبة.') }
    return ''
  }
  const toggleDone = (hw, studentId) => {
    update(d => {
      const h = d.homework.find(x => x.id === hw.id)
      h.doneBy = h.doneBy.includes(studentId) ? h.doneBy.filter(id => id !== studentId) : [...h.doneBy, studentId]
    })
  }

  return (
    <div>
      <h2 className="page-title">📚 الواجبات</h2>
      <p className="page-sub">المعلّم ينشر واجباً لشعبة ومادة بموعد تسليم، والطالب يؤشر إنجازه، وتُحسب نسبة الإنجاز تلقائياً.</p>

      {(user.role === 'student' || user.role === 'parent') && mine.map(st => (
        <Card key={st.id} title={`${st.avatar} ${st.name} — نسبة إنجاز الواجبات ${fmt(homeworkRate(db, st.id))}٪`}>
          <div className="progress"><span style={{ width: `${homeworkRate(db, st.id) || 0}%` }} /></div>
        </Card>
      ))}

      {staff && (
        <Card title={edit ? '✏️ تعديل واجب' : '➕ واجب جديد'}>
          <MiniForm
            key={edit?.id || 'new'}
            initial={edit || { dueDate: today() }}
            submitLabel={edit ? 'حفظ التعديل' : 'نشر الواجب'}
            onCancel={edit ? () => setEdit(null) : undefined}
            onSubmit={save}
            fields={[
              { name: 'sectionId', label: 'الشعبة', type: 'select', placeholder: 'اختر الشعبة', required: true, options: mySections.map(s => ({ value: s.id, label: sectionName(db, s.id) })) },
              { name: 'subjectId', label: 'المادة', type: 'select', placeholder: 'اختر المادة', required: true, options: db.subjects.map(s => ({ value: s.id, label: `${s.icon} ${s.name}` })) },
              { name: 'title', label: 'عنوان الواجب', required: true, placeholder: 'مثال: حل تمارين الدرس الثالث' },
              { name: 'details', label: 'التفاصيل', type: 'textarea', placeholder: 'تعليمات إضافية' },
              { name: 'dueDate', label: 'موعد التسليم', type: 'date', required: true },
            ]}
          />
        </Card>
      )}

      <Card title="الواجبات">
        {relevant.length ? relevant.map(h => {
          const sectionStudents = studentsOf(db).filter(s => s.sectionId === h.sectionId)
          const doneCount = h.doneBy.filter(id => sectionStudents.some(s => s.id === id)).length
          const overdue = h.dueDate < today()
          return (
            <article key={h.id} className="ann-item">
              <strong>{subjectById(db, h.subjectId)?.icon} {h.title}</strong>{' '}
              <Badge tone={overdue ? 'red' : 'green'}>{overdue ? 'انتهى موعده' : 'قائم'} • التسليم {h.dueDate}</Badge>
              <p>{h.details}</p>
              <p className="small muted">
                {sectionName(db, h.sectionId)} • {subjectById(db, h.subjectId)?.name} • المعلّم: {userById(db, h.teacherId)?.name} •
                أنجز {doneCount} من {sectionStudents.length}
              </p>
              {mine.filter(s => s.sectionId === h.sectionId).map(st => (
                <label key={st.id} className="field">
                  <span>
                    <input type="checkbox" checked={h.doneBy.includes(st.id)}
                      disabled={user.role === 'parent'}
                      onChange={() => toggleDone(h, st.id)} />{' '}
                    {user.role === 'parent' ? `إنجاز ${st.name}` : 'أنجزت هذا الواجب'}
                  </span>
                </label>
              ))}
              {staff && (
                <div className="row-actions">
                  <button className="btn small ghost" onClick={() => setEdit(h)}>تعديل</button>
                  <ConfirmDelete onDelete={() => update(d => { d.homework = d.homework.filter(x => x.id !== h.id) })} />
                </div>
              )}
            </article>
          )
        }) : <Empty text="لا واجبات بعد." />}
      </Card>
    </div>
  )
}
