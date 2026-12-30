// calc.js — دوال حساب نقية لقاعدة v4 (بلا React وبلا آثار جانبية)

const arr = (v) => (Array.isArray(v) ? v : []);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const mean = (nums) => (nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null);

const studentsOf = (db) => arr(db?.users).filter((u) => u.role === 'student');
const findUser = (db, id) => arr(db?.users).find((u) => u.id === id) || null;

// معدل مادة واحدة 0–100 مرجّح بالأوزان، أو null عند غياب الدرجات
export function subjectAverage(db, studentId, subjectId) {
  let weighted = 0;
  let weights = 0;
  for (const g of arr(db?.grades)) {
    if (g.studentId !== studentId || g.subjectId !== subjectId) continue;
    const max = Number(g.maxScore);
    if (!Number.isFinite(max) || max <= 0) continue;
    const weight = Number(g.weight) > 0 ? Number(g.weight) : 1;
    weighted += (Number(g.score) / max) * 100 * weight;
    weights += weight;
  }
  return weights > 0 ? weighted / weights : null;
}

// المعدل العام: متوسط معدلات المواد التي لها درجات، أو null
export function overallAverage(db, studentId) {
  const subjectIds = [...new Set(
    arr(db?.grades).filter((g) => g.studentId === studentId).map((g) => g.subjectId),
  )];
  const averages = subjectIds
    .map((sid) => subjectAverage(db, studentId, sid))
    .filter((v) => v !== null);
  return mean(averages);
}

// الترتيب تنازلياً بالمعدل العام ضمن النطاق؛ التعادل بنفس الرتبة.
// total = عدد الطلاب الذين لهم معدل عام في النطاق.
export function rankOf(db, studentId, scope) {
  const student = findUser(db, studentId);
  if (!student || student.role !== 'student') return null;
  const own = overallAverage(db, studentId);
  if (own === null) return null;

  let peers = studentsOf(db);
  if (scope === 'section') {
    peers = peers.filter((s) => s.sectionId && s.sectionId === student.sectionId);
  } else if (scope === 'grade') {
    const section = arr(db?.sections).find((s) => s.id === student.sectionId);
    if (!section) return null;
    const sectionIds = new Set(
      arr(db?.sections).filter((s) => s.gradeId === section.gradeId).map((s) => s.id),
    );
    peers = peers.filter((s) => sectionIds.has(s.sectionId));
  } else if (scope !== 'school') {
    return null;
  }

  const averages = peers
    .map((s) => overallAverage(db, s.id))
    .filter((v) => v !== null);
  const rank = 1 + averages.filter((v) => v > own + 1e-9).length;
  return { rank, total: averages.length };
}

// نسبة الحضور 0–100: (حاضر + متأخر) / الكل
export function attendanceRate(db, studentId) {
  const records = arr(db?.attendance).filter((a) => a.studentId === studentId);
  if (!records.length) return null;
  const present = records.filter((a) => a.status === 'حاضر' || a.status === 'متأخر').length;
  return (present / records.length) * 100;
}

// نسبة إنجاز واجبات شعبة الطالب 0–100
export function homeworkRate(db, studentId) {
  const student = findUser(db, studentId);
  if (!student?.sectionId) return null;
  const homework = arr(db?.homework).filter((h) => h.sectionId === student.sectionId);
  if (!homework.length) return null;
  const done = homework.filter((h) => arr(h.doneBy).includes(studentId)).length;
  return (done / homework.length) * 100;
}

// مجموع نقاط السلوك (قد يكون سالباً؛ صفر عند غياب القيود)
export function behaviorPoints(db, studentId) {
  return arr(db?.behaviorLog)
    .filter((b) => b.studentId === studentId)
    .reduce((sum, b) => sum + (Number(b.points) || 0), 0);
}

// إحصاءات شعبة: كل قيمة قد تكون null عند غياب البيانات.
// behavior مطبّعة 0–100: 50 + متوسط نقاط الطالب × 5 محصورة.
// overall = نتائج 50% + حضور 20% + واجبات 20% + سلوك 10%،
// مع إعادة ترجيح المكونات المتاحة فقط عند غياب بعضها.
export function sectionStats(db, sectionId) {
  const members = studentsOf(db).filter((s) => s.sectionId === sectionId);
  const results = mean(members.map((s) => overallAverage(db, s.id)).filter((v) => v !== null));
  const attendance = mean(members.map((s) => attendanceRate(db, s.id)).filter((v) => v !== null));
  const homework = mean(members.map((s) => homeworkRate(db, s.id)).filter((v) => v !== null));
  const behavior = members.length
    ? clamp(50 + mean(members.map((s) => behaviorPoints(db, s.id))) * 5, 0, 100)
    : null;

  const parts = [
    [results, 0.5],
    [attendance, 0.2],
    [homework, 0.2],
    [behavior, 0.1],
  ].filter(([v]) => v !== null);
  const overall = parts.length
    ? parts.reduce((sum, [v, w]) => sum + v * w, 0) / parts.reduce((sum, [, w]) => sum + w, 0)
    : null;

  return { students: members.length, results, attendance, homework, behavior, overall };
}

// مجاميع فاتورة واحدة: الصافي بعد الخصم، المدفوع، المتبقي، الحالة
export function invoiceTotals(db, invoice) {
  const net = Math.max(0, (Number(invoice?.amount) || 0) - (Number(invoice?.discount) || 0));
  const paid = arr(db?.payments)
    .filter((p) => p.invoiceId === invoice?.id)
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const remaining = Math.max(0, net - paid);
  const status = remaining <= 0 ? 'مدفوعة' : paid > 0 ? 'جزئية' : 'غير مدفوعة';
  return { net, paid, remaining, status };
}

// رسوم طالب: إجمالي المفوتر (صافٍ) والمدفوع والمتبقي
export function studentFees(db, studentId) {
  let invoiced = 0;
  let paid = 0;
  let remaining = 0;
  for (const invoice of arr(db?.invoices).filter((i) => i.studentId === studentId)) {
    const t = invoiceTotals(db, invoice);
    invoiced += t.net;
    paid += t.paid;
    remaining += t.remaining;
  }
  return { invoiced, paid, remaining };
}

// نسبة التحصيل الكلية 0–100، أو null عند غياب فواتير صافية
export function collectionRate(db) {
  let net = 0;
  let paid = 0;
  for (const invoice of arr(db?.invoices)) {
    const t = invoiceTotals(db, invoice);
    net += t.net;
    paid += Math.min(t.paid, t.net);
  }
  return net > 0 ? (paid / net) * 100 : null;
}

// لوحة الشرف: أفضل 3 طلاب بالمعدل العام + نجوم الحضور والسلوك والواجبات
export function honorBoard(db) {
  const students = studentsOf(db);
  const sections = arr(db?.sections);

  const ranked = students
    .map((student) => ({ student, overall: overallAverage(db, student.id) }))
    .filter((x) => x.overall !== null)
    .sort((a, b) => b.overall - a.overall);
  const top = ranked.slice(0, 3).map(({ student, overall }) => ({
    student,
    overall,
    section: sections.find((s) => s.id === student.sectionId) || null,
  }));

  const star = (valueOf, requireData) => {
    let best = null;
    for (const student of students) {
      const value = valueOf(student);
      if (value === null || (requireData && !requireData(student))) continue;
      if (!best || value > best.value) best = { student, value };
    }
    return best;
  };

  return {
    top,
    attendanceStar: star((s) => attendanceRate(db, s.id)),
    behaviorStar: star(
      (s) => behaviorPoints(db, s.id),
      (s) => arr(db?.behaviorLog).some((b) => b.studentId === s.id),
    ),
    homeworkStar: star((s) => homeworkRate(db, s.id)),
  };
}

// تقريب لعدد صحيح، أو '—' عند null/غير الرقمي
export function fmt(n) {
  return n === null || n === undefined || !Number.isFinite(Number(n)) ? '—' : String(Math.round(Number(n)));
}

// أرقام عربية مشرقية ٠١٢٣٤٥٦٧٨٩
export function arNum(n) {
  if (n === null || n === undefined) return '—';
  return String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]).replace('.', '٫');
}
