import { useState } from 'react'
import { Card, Empty, Badge, MiniForm, ConfirmDelete } from '../components/ui.jsx'
import { clean, nextId, today, sectionName, userById, subjectById, announcementVisible, audienceAr, teachersOf } from '../lib/util.js'
import { AnnouncementsList } from './Dashboard.jsx'

export function Announcements({ db, user, update, notify }) {
  const staff = user.role === 'principal' || user.role === 'teacher'
  const [edit, setEdit] = useState(null)
  const save = v => {
    if (!clean(v.title) || !clean(v.body)) return 'اكتب عنوان الإعلان ونصه.'
    const needsTarget = v.audience === 'section' || v.audience === 'grade'
    if (needsTarget && !v.targetId) return 'اختر الشعبة أو الصف المستهدف.'
    const row = {
      authorId: user.id, title: clean(v.title, 120), body: clean(v.body, 1000),
      audience: v.audience || 'all', targetId: needsTarget ? +v.targetId : null,
      pinned: !!v.pinned, date: today(),
    }
    if (edit) { update(d => Object.assign(d.announcements.find(a => a.id === edit.id), row)); setEdit(null); notify('حُدّث الإعلان.') }
    else { update(d => d.announcements.push({ id: nextId(d.announcements), ...row })); notify('نُشر الإعلان لجمهوره المستهدف.') }
    return ''
  }
  const mine = db.announcements.filter(a => announcementVisible(db, user, a))
  return (
    <div>
      <h2 className="page-title">📢 الإعلانات</h2>
      <p className="page-sub">إعلانات موجهة: للجميع أو لدور أو لصف أو لشعبة، مع إمكانية التثبيت في الأعلى.</p>
      {staff && (
        <Card title={edit ? '✏️ تعديل إعلان' : '➕ إعلان جديد'}>
          <MiniForm
            key={edit?.id || 'new'}
            initial={edit || { audience: 'all' }}
            submitLabel={edit ? 'حفظ التعديل' : 'نشر الإعلان'}
            onCancel={edit ? () => setEdit(null) : undefined}
            onSubmit={save}
            fields={[
              { name: 'title', label: 'العنوان', required: true },
              { name: 'body', label: 'النص', type: 'textarea', required: true },
              { name: 'audience', label: 'الجمهور', type: 'select', options: [
                { value: 'all', label: 'للجميع' }, { value: 'students', label: 'للطلاب' },
                { value: 'parents', label: 'لأولياء الأمور' }, { value: 'teachers', label: 'للمعلّمين' },
                { value: 'grade', label: 'لصف محدد' }, { value: 'section', label: 'لشعبة محددة' },
              ] },
              { name: 'targetId', label: 'الصف أو الشعبة (عند التوجيه)', type: 'select', placeholder: '— اختر —', options: [
                ...db.gradeLevels.map(g => ({ value: g.id, label: `صف: ${g.name}` })),
                ...db.sections.map(s => ({ value: s.id, label: `شعبة: ${sectionName(db, s.id)}` })),
              ] },
              { name: 'pinned', label: 'تثبيت في الأعلى 📌', type: 'checkbox' },
            ]}
          />
          <p className="small muted">ملاحظة: عند اختيار «لصف» اختر صفاً من القائمة، وعند «لشعبة» اختر شعبة.</p>
        </Card>
      )}
      <Card title="الإعلانات الظاهرة لك">
        <AnnouncementsList db={db} user={user} limit={30} />
        {staff && mine.length > 0 && (
          <>
            <h4>إدارة الإعلانات</h4>
            {mine.map(a => (
              <div key={a.id} className="ann-item">
                <strong>{a.title}</strong> <Badge tone="blue">{audienceAr(db, a)}</Badge>
                <div className="row-actions">
                  <button className="btn small ghost" onClick={() => setEdit(a)}>تعديل</button>
                  <ConfirmDelete onDelete={() => update(d => { d.announcements = d.announcements.filter(x => x.id !== a.id) })} />
                </div>
              </div>
            ))}
          </>
        )}
      </Card>
    </div>
  )
}

export function Messages({ db, user, update, notify }) {
  const staff = user.role === 'principal' || user.role === 'teacher'
  const [replyText, setReplyText] = useState({})
  const visible = db.messages.filter(m => {
    if (user.role === 'principal') return true
    if (user.role === 'teacher') return !m.teacherId || m.teacherId === user.id
    return m.senderId === user.id
  }).sort((a, b) => String(b.date).localeCompare(String(a.date)))

  const send = v => {
    if (!clean(v.body)) return 'اكتب نص الاستفسار.'
    update(d => d.messages.push({
      id: nextId(d.messages), senderId: user.id,
      teacherId: v.teacherId ? +v.teacherId : null,
      subjectId: v.subjectId ? +v.subjectId : null,
      body: clean(v.body, 1000), reply: '', date: today(),
    }))
    notify('أُرسل استفسارك، وسيصلك الرد هنا.'); return ''
  }
  const reply = id => {
    const text = clean(replyText[id], 1000)
    if (!text) return notify('اكتب الرد أولاً.', true)
    update(d => { d.messages.find(m => m.id === id).reply = text })
    notify('أُرسل الرد.')
  }

  return (
    <div>
      <h2 className="page-title">💬 الاستفسارات والرسائل</h2>
      <p className="page-sub">الطالب أو ولي الأمر يرسل استفساراً عن مادة أو معلّم، ويرد المعلّم هنا.</p>
      {!staff && (
        <Card title="➕ استفسار جديد">
          <MiniForm submitLabel="إرسال الاستفسار" onSubmit={send} fields={[
            { name: 'subjectId', label: 'المادة', type: 'select', placeholder: '— عام —', options: db.subjects.map(s => ({ value: s.id, label: `${s.icon} ${s.name}` })) },
            { name: 'teacherId', label: 'المعلّم', type: 'select', placeholder: '— أي معلّم —', options: teachersOf(db).map(t => ({ value: t.id, label: t.name })) },
            { name: 'body', label: 'نص الاستفسار', type: 'textarea', required: true },
          ]} />
        </Card>
      )}
      <Card title={staff ? 'الاستفسارات الواردة' : 'استفساراتي'}>
        {visible.length ? visible.map(m => (
          <article key={m.id} className="ann-item">
            <strong>{userById(db, m.senderId)?.name || 'مستخدم'}</strong>
            {m.subjectId ? <> • {subjectById(db, m.subjectId)?.name}</> : null}
            {m.teacherId ? <> • إلى {userById(db, m.teacherId)?.name}</> : null}
            <span className="small muted"> • {m.date}</span>
            <p>{m.body}</p>
            {m.reply
              ? <p><Badge tone="green">الرد</Badge> {m.reply}</p>
              : <Badge tone="amber">بانتظار الرد</Badge>}
            {staff && (
              <div className="row-actions">
                <input placeholder="اكتب الرد…" value={replyText[m.id] || ''}
                  onChange={e => setReplyText(r => ({ ...r, [m.id]: e.target.value }))} />
                <button className="btn primary small" onClick={() => reply(m.id)}>رد</button>
                <ConfirmDelete onDelete={() => update(d => { d.messages = d.messages.filter(x => x.id !== m.id) })} />
              </div>
            )}
          </article>
        )) : <Empty text="لا استفسارات بعد." />}
      </Card>
    </div>
  )
}
