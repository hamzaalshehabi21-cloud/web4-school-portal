import { useState } from 'react'
import { Card, Empty, Badge, MiniForm, SearchBar, ConfirmDelete } from '../components/ui.jsx'
import { clean, nextId, roleAr, sectionName, teachersOf, studentsOf, userById } from '../lib/util.js'

export default function Structure({ db, user, update, notify }) {
  const [q, setQ] = useState('')
  const [editUser, setEditUser] = useState(null)
  if (user.role !== 'principal')
    return <Card><Empty text="هذا القسم لإدارة المدرسة فقط." /></Card>

  const pending = db.users.filter(u => u.status === 'pending')
  const users = db.users.filter(u => u.name.includes(q) || u.email.includes(q))
  const teacherOpts = teachersOf(db).map(t => ({ value: t.id, label: t.name }))
  const sectionOpts = db.sections.map(s => ({ value: s.id, label: sectionName(db, s.id) }))
  const studentOpts = studentsOf(db).map(s => ({ value: s.id, label: `${s.name} (${sectionName(db, s.sectionId)})` }))

  const addGrade = v => {
    if (!clean(v.name)) return 'أدخل اسم الصف.'
    update(d => d.gradeLevels.push({ id: nextId(d.gradeLevels), name: clean(v.name, 40), stage: clean(v.stage, 40) }))
    notify('أُضيف الصف.'); return ''
  }
  const addSection = v => {
    if (!v.gradeId || !clean(v.name)) return 'اختر الصف واسم الشعبة.'
    update(d => d.sections.push({ id: nextId(d.sections), gradeId: +v.gradeId, name: clean(v.name, 10), homeroomTeacherId: v.homeroomTeacherId ? +v.homeroomTeacherId : null }))
    notify('أُضيفت الشعبة.'); return ''
  }
  const addSubject = v => {
    if (!clean(v.name)) return 'أدخل اسم المادة.'
    update(d => d.subjects.push({ id: nextId(d.subjects), name: clean(v.name, 40), icon: clean(v.icon, 4) || '📘' }))
    notify('أُضيفت المادة.'); return ''
  }
  const addAssignment = v => {
    if (!v.teacherId || !v.subjectId || !v.sectionId) return 'اختر المعلّم والمادة والشعبة.'
    if (db.assignments.some(a => a.teacherId === +v.teacherId && a.subjectId === +v.subjectId && a.sectionId === +v.sectionId))
      return 'هذا الإسناد موجود مسبقاً.'
    update(d => d.assignments.push({ id: nextId(d.assignments), teacherId: +v.teacherId, subjectId: +v.subjectId, sectionId: +v.sectionId }))
    notify('أُسندت المادة للمعلّم في الشعبة.'); return ''
  }
  const saveUser = v => {
    update(d => {
      const u = d.users.find(x => x.id === editUser.id)
      if (!u) return
      u.name = clean(v.name, 60) || u.name
      u.role = v.role
      u.sectionId = v.role === 'student' && v.sectionId ? +v.sectionId : null
      u.childIds = v.role === 'parent' && v.childId ? [...new Set([...(u.childIds || []), +v.childId])] : (u.childIds || [])
      u.status = 'active'
    })
    setEditUser(null); notify('حُفظ المستخدم وفُعّل حسابه.'); return ''
  }
  const remove = (coll, id) => update(d => { d[coll] = d[coll].filter(x => x.id !== id) })

  return (
    <div>
      <h2 className="page-title">🏗️ الهيكل والمستخدمون</h2>
      <p className="page-sub">مراحل وصفوف وشعب ومواد، وإسناد المعلّمين، وموافقة الإدارة على طلبات الانضمام بكود المدرسة.</p>

      {pending.length > 0 && (
        <Card title={`📨 طلبات انضمام بانتظار الموافقة (${pending.length})`}>
          {pending.map(u => (
            <div key={u.id} className="ann-item">
              <strong>{u.name}</strong> — {u.email} — الدور المطلوب: <Badge tone="amber">{roleAr[u.role]}</Badge>
              <div className="row-actions">
                <button className="btn primary small" onClick={() => setEditUser(u)}>موافقة وضبط الربط</button>
                <ConfirmDelete label="رفض" onDelete={() => remove('users', u.id)} />
              </div>
            </div>
          ))}
        </Card>
      )}

      {editUser && (
        <Card title={`ضبط حساب: ${editUser.name}`}>
          <MiniForm
            initial={{ name: editUser.name, role: editUser.role, sectionId: editUser.sectionId || '', childId: '' }}
            submitLabel="حفظ وتفعيل"
            onCancel={() => setEditUser(null)}
            onSubmit={saveUser}
            fields={[
              { name: 'name', label: 'الاسم', required: true },
              { name: 'role', label: 'الدور', type: 'select', options: Object.entries(roleAr).map(([value, label]) => ({ value, label })) },
              { name: 'sectionId', label: 'شعبة الطالب (إن كان طالباً)', type: 'select', placeholder: '— بلا شعبة —', options: sectionOpts },
              { name: 'childId', label: 'ربط بابن (إن كان ولي أمر)', type: 'select', placeholder: '— اختر طالباً —', options: studentOpts },
            ]}
          />
          {editUser.role === 'parent' && (editUser.childIds || []).length > 0 && (
            <p className="small muted">الأبناء المرتبطون: {editUser.childIds.map(id => userById(db, id)?.name).filter(Boolean).join('، ')}</p>
          )}
        </Card>
      )}

      <div className="grid-3">
        <Card title="🎓 الصفوف">
          {db.gradeLevels.map(g => (
            <div key={g.id} className="ann-item">
              <strong>{g.name}</strong> <span className="muted small">{g.stage}</span>
              <div className="row-actions"><ConfirmDelete onDelete={() => remove('gradeLevels', g.id)} /></div>
            </div>
          ))}
          {!db.gradeLevels.length && <Empty />}
          <MiniForm submitLabel="إضافة صف" onSubmit={addGrade} fields={[
            { name: 'name', label: 'اسم الصف', placeholder: 'مثال: الثامن', required: true },
            { name: 'stage', label: 'المرحلة', placeholder: 'مثال: إعدادي' },
          ]} />
        </Card>

        <Card title="🏫 الشعب">
          {db.sections.map(s => (
            <div key={s.id} className="ann-item">
              <strong>{sectionName(db, s.id)}</strong>
              <div className="small muted">
                رائد الشعبة: {userById(db, s.homeroomTeacherId)?.name || '—'} •
                {' '}{studentsOf(db).filter(st => st.sectionId === s.id).length} طالب
              </div>
              <div className="row-actions"><ConfirmDelete onDelete={() => remove('sections', s.id)} /></div>
            </div>
          ))}
          {!db.sections.length && <Empty />}
          <MiniForm submitLabel="إضافة شعبة" onSubmit={addSection} fields={[
            { name: 'gradeId', label: 'الصف', type: 'select', placeholder: 'اختر الصف', required: true, options: db.gradeLevels.map(g => ({ value: g.id, label: g.name })) },
            { name: 'name', label: 'اسم الشعبة', placeholder: 'أ / ب', required: true },
            { name: 'homeroomTeacherId', label: 'رائد الشعبة', type: 'select', placeholder: '— لاحقاً —', options: teacherOpts },
          ]} />
        </Card>

        <Card title="📚 المواد">
          {db.subjects.map(s => (
            <div key={s.id} className="ann-item">
              <strong>{s.icon} {s.name}</strong>
              <div className="row-actions"><ConfirmDelete onDelete={() => remove('subjects', s.id)} /></div>
            </div>
          ))}
          {!db.subjects.length && <Empty />}
          <MiniForm submitLabel="إضافة مادة" onSubmit={addSubject} fields={[
            { name: 'name', label: 'اسم المادة', required: true },
            { name: 'icon', label: 'أيقونة', placeholder: '📘' },
          ]} />
        </Card>
      </div>

      <Card title="🔗 إسناد المواد للمعلّمين">
        <p className="small muted">المعلّم يرى فقط شعبَه المسندة إليه وطلابها في كل الأقسام.</p>
        {db.assignments.length ? (
          <div className="table-wrap"><table>
            <thead><tr><th>المعلّم</th><th>المادة</th><th>الشعبة</th><th></th></tr></thead>
            <tbody>
              {db.assignments.map(a => (
                <tr key={a.id}>
                  <td>{userById(db, a.teacherId)?.name}</td>
                  <td>{db.subjects.find(s => s.id === a.subjectId)?.name}</td>
                  <td>{sectionName(db, a.sectionId)}</td>
                  <td><ConfirmDelete onDelete={() => remove('assignments', a.id)} /></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        ) : <Empty />}
        <MiniForm submitLabel="إسناد" onSubmit={addAssignment} fields={[
          { name: 'teacherId', label: 'المعلّم', type: 'select', placeholder: 'اختر المعلّم', required: true, options: teacherOpts },
          { name: 'subjectId', label: 'المادة', type: 'select', placeholder: 'اختر المادة', required: true, options: db.subjects.map(s => ({ value: s.id, label: `${s.icon} ${s.name}` })) },
          { name: 'sectionId', label: 'الشعبة', type: 'select', placeholder: 'اختر الشعبة', required: true, options: sectionOpts },
        ]} />
      </Card>

      <Card title="👥 المستخدمون">
        <SearchBar value={q} onChange={setQ} placeholder="ابحث بالاسم أو الإيميل" />
        <div className="table-wrap"><table>
          <thead><tr><th>الاسم</th><th>الإيميل</th><th>الدور</th><th>الشعبة / الأبناء</th><th>الحالة</th><th></th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>{u.avatar || '👤'} <strong>{u.name}</strong></td>
                <td dir="ltr">{u.email}</td>
                <td><Badge tone={u.role === 'principal' ? 'violet' : u.role === 'teacher' ? 'blue' : u.role === 'parent' ? 'amber' : 'green'}>{roleAr[u.role]}</Badge></td>
                <td className="small">
                  {u.role === 'student' ? sectionName(db, u.sectionId)
                    : u.role === 'parent' ? (u.childIds || []).map(id => userById(db, id)?.name).filter(Boolean).join('، ') || '—'
                    : '—'}
                </td>
                <td>{u.status === 'pending' ? <Badge tone="amber">بانتظار الموافقة</Badge> : <Badge tone="green">مفعّل</Badge>}</td>
                <td>
                  <div className="row-actions">
                    <button className="btn small ghost" onClick={() => setEditUser(u)}>تعديل</button>
                    {u.id !== user.id && <ConfirmDelete onDelete={() => remove('users', u.id)} />}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
        {!users.length && <Empty text="لا مستخدمين مطابقين للبحث." />}
      </Card>
    </div>
  )
}
