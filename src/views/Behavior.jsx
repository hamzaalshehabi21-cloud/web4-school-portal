import { Card, Empty, Badge, MiniForm, ConfirmDelete } from '../components/ui.jsx'
import { clean, nextId, today, sectionName, userById, visibleStudents } from '../lib/util.js'
import { behaviorPoints } from '../lib/calc.js'

export default function Behavior({ db, user, update, notify }) {
  const staff = user.role === 'principal' || user.role === 'teacher'
  const mine = visibleStudents(db, user)
  // الملاحظة الداخلية لا تصل للأهل ولا للطالب
  const visibleLog = db.behaviorLog.filter(l =>
    mine.some(s => s.id === l.studentId) && (staff || l.visibility === 'parents'))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))

  const addLog = v => {
    const criterion = db.behaviorCriteria.find(c => c.id === +v.criterionId)
    if (!v.studentId || !criterion) return 'اختر الطالب والمعيار.'
    update(d => d.behaviorLog.push({
      id: nextId(d.behaviorLog), studentId: +v.studentId, criterionId: criterion.id,
      points: criterion.points, note: clean(v.note, 300),
      visibility: v.visibility === 'internal' ? 'internal' : 'parents',
      teacherId: user.id, date: today(),
    }))
    notify('سُجّلت الملاحظة ونقاطها.'); return ''
  }
  const addCriterion = v => {
    const points = +v.points
    if (!clean(v.label) || !points) return 'اكتب المعيار ونقاطاً غير صفرية (موجبة أو سالبة).'
    update(d => d.behaviorCriteria.push({ id: nextId(d.behaviorCriteria), label: clean(v.label, 60), points }))
    notify('أُضيف معيار السلوك.'); return ''
  }

  return (
    <div>
      <h2 className="page-title">⭐ السلوك والملاحظات</h2>
      <p className="page-sub">معايير بنقاط موجبة وسالبة، وكل ملاحظة إما داخلية للمدرسة أو تصل لولي الأمر.</p>

      <div className="grid-2">
        {mine.slice(0, staff ? 12 : 4).map(st => (
          <Card key={st.id} title={`${st.avatar} ${st.name}`}>
            <p className="small muted">{sectionName(db, st.sectionId)}</p>
            <p>مجموع نقاط السلوك: <strong>{behaviorPoints(db, st.id) > 0 ? '+' : ''}{behaviorPoints(db, st.id)}</strong></p>
          </Card>
        ))}
      </div>

      {staff && (
        <div className="grid-2">
          <Card title="➕ تسجيل ملاحظة">
            <MiniForm submitLabel="تسجيل" onSubmit={addLog} fields={[
              { name: 'studentId', label: 'الطالب', type: 'select', placeholder: 'اختر الطالب', required: true, options: mine.map(s => ({ value: s.id, label: `${s.name} (${sectionName(db, s.sectionId)})` })) },
              { name: 'criterionId', label: 'المعيار', type: 'select', placeholder: 'اختر المعيار', required: true, options: db.behaviorCriteria.map(c => ({ value: c.id, label: `${c.label} (${c.points > 0 ? '+' : ''}${c.points})` })) },
              { name: 'visibility', label: 'من يراها؟', type: 'select', options: [
                { value: 'parents', label: 'تصل لولي الأمر' },
                { value: 'internal', label: 'داخلية للمدرسة فقط' },
              ] },
              { name: 'note', label: 'ملاحظة', type: 'textarea', placeholder: 'تفاصيل اختيارية' },
            ]} />
          </Card>
          <Card title="معايير السلوك">
            {db.behaviorCriteria.map(c => (
              <div key={c.id} className="ann-item">
                <Badge tone={c.points > 0 ? 'green' : 'red'}>{c.points > 0 ? '+' : ''}{c.points}</Badge> {c.label}
                {user.role === 'principal' && (
                  <div className="row-actions">
                    <ConfirmDelete onDelete={() => update(d => { d.behaviorCriteria = d.behaviorCriteria.filter(x => x.id !== c.id) })} />
                  </div>
                )}
              </div>
            ))}
            {user.role === 'principal' && (
              <MiniForm submitLabel="إضافة معيار" onSubmit={addCriterion} fields={[
                { name: 'label', label: 'المعيار', required: true, placeholder: 'مثال: مشاركة مميزة' },
                { name: 'points', label: 'النقاط (+ أو -)', type: 'number', required: true },
              ]} />
            )}
          </Card>
        </div>
      )}

      <Card title="سجل الملاحظات">
        {visibleLog.length ? visibleLog.slice(0, 60).map(l => (
          <article key={l.id} className="ann-item">
            <Badge tone={l.points > 0 ? 'green' : 'red'}>{l.points > 0 ? '+' : ''}{l.points}</Badge>{' '}
            <strong>{userById(db, l.studentId)?.name}</strong> — {db.behaviorCriteria.find(c => c.id === l.criterionId)?.label || 'ملاحظة'}
            {l.note && <p>{l.note}</p>}
            <p className="small muted">
              {l.date} • {userById(db, l.teacherId)?.name || 'المدرسة'} •
              {l.visibility === 'internal' ? ' 🔒 داخلية' : ' 👨‍👩‍👧 تصل للأهل'}
            </p>
            {staff && (
              <div className="row-actions">
                <ConfirmDelete onDelete={() => update(d => { d.behaviorLog = d.behaviorLog.filter(x => x.id !== l.id) })} />
              </div>
            )}
          </article>
        )) : <Empty text="لا ملاحظات ظاهرة لك." />}
      </Card>
    </div>
  )
}
