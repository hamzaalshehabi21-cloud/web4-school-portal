// أدوات مشتركة: تنظيف مدخلات، تواريخ، كلمات سر، صلاحيات
export const clean = (s, max = 300) => String(s ?? '').trim().slice(0, max)
export const nextId = rows => (rows.length ? Math.max(...rows.map(r => r.id || 0)) + 1 : 1)
export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const roleAr = { principal: 'المدير', teacher: 'معلّم', student: 'طالب', parent: 'ولي أمر' }
export const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس']
export const PERIODS = [1, 2, 3, 4, 5, 6]
// يوم الأسبوع الدراسي: الأحد=0 ... الخميس=4، والجمعة/السبت يعودان للأحد للعرض
export function schoolDayIndex(date = new Date()) {
  const d = date.getDay() // 0 أحد ... 6 سبت
  return d >= 0 && d <= 4 ? d : 0
}
export async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(salt + ':' + password)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
}
export const newSalt = () =>
  [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('')

export const userById = (db, id) => db.users.find(u => u.id === id)
export const sectionById = (db, id) => db.sections.find(s => s.id === id)
export const gradeById = (db, id) => db.gradeLevels.find(g => g.id === id)
export const subjectById = (db, id) => db.subjects.find(s => s.id === id)
export const sectionName = (db, id) => {
  const s = sectionById(db, id)
  if (!s) return '—'
  const g = gradeById(db, s.gradeId)
  return `${g ? g.name + ' ' : ''}${s.name}`
}
export const studentsOf = db => db.users.filter(u => u.role === 'student' && u.status === 'active')
export const teachersOf = db => db.users.filter(u => u.role === 'teacher' && u.status === 'active')

// شعب المعلّم: من الإسناد + الشعبة التي هو رائدها
export function teacherSectionIds(db, teacherId) {
  const ids = new Set(db.assignments.filter(a => a.teacherId === teacherId).map(a => a.sectionId))
  db.sections.filter(s => s.homeroomTeacherId === teacherId).forEach(s => ids.add(s.id))
  return [...ids]
}
// الطلاب الذين يحق للمستخدم رؤيتهم حسب دوره (قلب الصلاحيات)
export function visibleStudents(db, user) {
  const all = studentsOf(db)
  if (!user) return []
  if (user.role === 'principal') return all
  if (user.role === 'teacher') {
    const secs = teacherSectionIds(db, user.id)
    return all.filter(s => secs.includes(s.sectionId))
  }
  if (user.role === 'student') return all.filter(s => s.id === user.id)
  if (user.role === 'parent') return all.filter(s => (user.childIds || []).includes(s.id))
  return []
}
export const canSeeStudent = (db, user, studentId) =>
  visibleStudents(db, user).some(s => s.id === studentId)

export function announcementVisible(db, user, a) {
  if (!user) return a.audience === 'all'
  if (user.role === 'principal') return true
  switch (a.audience) {
    case 'all': return true
    case 'teachers': return user.role === 'teacher'
    case 'parents': return user.role === 'parent'
    case 'students': return user.role === 'student'
    case 'section': {
      if (user.role === 'student') return user.sectionId === a.targetId
      if (user.role === 'teacher') return teacherSectionIds(db, user.id).includes(a.targetId)
      if (user.role === 'parent')
        return studentsOf(db).some(s => (user.childIds || []).includes(s.id) && s.sectionId === a.targetId)
      return false
    }
    case 'grade': {
      const secIds = db.sections.filter(s => s.gradeId === a.targetId).map(s => s.id)
      if (user.role === 'student') return secIds.includes(user.sectionId)
      if (user.role === 'teacher') return teacherSectionIds(db, user.id).some(id => secIds.includes(id))
      if (user.role === 'parent')
        return studentsOf(db).some(s => (user.childIds || []).includes(s.id) && secIds.includes(s.sectionId))
      return false
    }
    default: return false
  }
}
export const audienceAr = (db, a) => {
  switch (a.audience) {
    case 'all': return 'للجميع'
    case 'teachers': return 'للمعلّمين'
    case 'parents': return 'لأولياء الأمور'
    case 'students': return 'للطلاب'
    case 'section': return `لشعبة ${sectionName(db, a.targetId)}`
    case 'grade': return `لصف ${gradeById(db, a.targetId)?.name || ''}`
    default: return ''
  }
}
export const money = n => `$${Math.round(n || 0).toLocaleString('en-US')}`
