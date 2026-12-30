// seed.js — قاعدة البيانات v4: فارغة / تجريبية / ترحيل من v3
// بلا أي اعتماديات؛ تعمل في المتصفح وNode.
// كل المعرّفات أرقام صحيحة (توافقاً مع nextId الرقمي وتحويلات +id في الواجهات).
// مخطط معرّفات البيانات التجريبية: المدير 1، المعلمون 2–8، الطلاب 9–44،
// أولياء الأمور 45–56، الصفوف 1–3، الشعب 11–16، المواد 21–26،
// وبقية الكيانات في نطاقات مئوية/ألفية متمايزة.

export const SCHOOL_CODE = 'OMAR2026';

// SHA-256(salt + ':' + '123456') حيث salt = 'demo' + id الرقمي لكل مستخدم تجريبي.
// محسوبة مسبقاً ومضمّنة هنا لأن التجزئة المتزامنة غير متاحة في المتصفح.
const DEMO_HASHES = {
  1: '73862ddedf92f7681df6a3886e18ca0078ed4de4a0471aa137f2137d6bfc6415',
  2: 'a77480c0efbcc40f8b1f02e8a6d90916f5d8eed8235eea88bc11b6c75b7a0aab',
  3: 'df2dfea29132204093f76d3e14b14feb5c55edb658408486d9be513b55df4ec6',
  4: '37f815f6f8963ff35ccb2ab97f8fb2a21df9d37c4b78994eff040bd9323498a9',
  5: '6903aae836e1d8e587b8dbcfca02461d2e6b5273045c3c741c3e3038bfcd0b24',
  6: '368ca5cfef7298caeeceb6b781ca4298151d552acc1b64c5a82e4a8c371cae78',
  7: 'ad1925be75e0669e165b23318378071004f57c2c53f72fba072ce2ff57b52358',
  8: 'e2840c7379538ea184440f325e83886db2f49cc8ff7fb4cb68063d17182f6afd',
  9: '13312921d2946c9eedbffc6446e93024e70cec9304500b9660d9b25d7fe3f8a9',
  10: 'da660e408f15ed349bcab94df3f52cab2c2385d7be69de9a49fe62ffb165ca52',
  11: 'd3f2645e30e85e39649c0d083876afe5980dbb4187737c90d220bf0d0e1d41b8',
  12: 'bc5a66d86b7c1be8f78ac8bc916ffcac9ed6fe269456ca0c968eb4f8c2c97ff5',
  13: '43d1258c8a6f1db57ffb53634eced978e48bd028f27ac09178653623fc40516a',
  14: 'f7c72f2aa4422ff8fcc2c7e586836ea9a86744f16bf60159c2adbfb6c54f87a7',
  15: 'c24e96a3eb69c8bd4d887d9a8711d4a7e3b8dafdd9996680ea688db1dbccf687',
  16: '959d6ae4281c26163842c1f3fc542b8813e2b0e99588f737cda37ae28257c5d9',
  17: 'd49aafb8e1126e9159c4f2d027a1dd38587baebc7feb0787b148f8196bac4945',
  18: '098f487c1b5125113a28a68ec32a0743bc47aecbd355ef2dcf57db4baff5c4df',
  19: 'c374fadcbdebdc94b3f57ac1b2ea383d80524a3d0a4f776eba1ddf054fb05548',
  20: '5e6cd7141aaf4f6cb4265bf989836ec1c316a5cc5f0573a2133ad910de4420bb',
  21: 'e17567c1cb2b138c05988a198d3b0741bf4325dc08dba0ccee5d3b10312482e2',
  22: '23e83f053bcf10e2db58f1dbb1d371064bc38d903533d6372b60030d04d696ce',
  23: 'd22a61860a49d18bae3c9b02af52f8a81851bba6cd7aa10beb1e2bc36a469d5d',
  24: 'ebeb04a7ca55bf396358df1a77d04b02b4aa68e1cedbe02deaf5dec0e3673ad0',
  25: '1ce2a0224e379b897473d3bc9343587a4449c41f2a9252ffd8069d847b7ea2cb',
  26: '25664a824daeee14502abdbd15b885944e0a4d81c81eec7860093e04a57d795c',
  27: 'bfed01067b68da8ec3498c151653c93e6624b8cad7453d628edaabfe9b1b39f4',
  28: 'afb3fcb6cbe30235ee314a48ad2ec74f6ed0e18edc6c89b46b565ccb84b97903',
  29: 'c6623bb9d3b2e3438f64a99e49edad3f7816aef842653b1d702a1429a0f28290',
  30: '09c1f46ce2ee2e95d2ae602c0cf628c50ec431ad5e1345863dac97f0633b9cea',
  31: '9500f6b4126f4199dd466e820ebf4904ae7b039d13c286b823c2e08a160d7ef4',
  32: 'fbe0bfe6aa1c08c0e11d8691b3b618a33b55db1fe602285a41c2212317b3f95c',
  33: '9f5291058215424d223015afa0ed00612817dfb2282463ae83189cb10a15d984',
  34: '529e4b7a1a70d5a8e7849731bb13f7fd480efce94a184800f1a4cef1da6e8f41',
  35: 'ffd6255a138d355597e394c48e19d330b2b442b7d22f813deaf3458fd819421a',
  36: 'b0e28a725a0cc883c950ed03c09ae97af1de351885ba06a5f247b16345456bd0',
  37: '740fc6dd9ed2c4a6a542bc08b7903ef18e45fd7bdc4d6afb0a3869c8ba26bc36',
  38: '648ebbd5543a2fbaac46c77668f01e0d8becf6d57d19bdb7ddcc20b3801ccdd0',
  39: '8a8ef335bc0163d886b3a03aff92169d1a0b802ebc21db04d7492ee4764310a0',
  40: '5cdf41e4e70b709c0943b6f97eac0e8b14a0e3835d58e82188198afdd3a552ba',
  41: '8c2251fd10741e16a1407ed99d2feb50b05a8737e3e3084612a2b369f3e1dcfc',
  42: '148f7ddac7aacfa6a300edb68c20c472a1a44cf6a0836a9c165076e72f2f7d9e',
  43: '40b1912a569b17ec7b2743f5bf6d41442c9c115968a22dc60f9afb935c6fcf51',
  44: '74e8a669287955186673f57cde50acd27a7e28d0c5fa1d84c7d1e80521af6406',
  45: 'a2cc23435df4d19a08241cdb21e98edc040206c022a30fad7e03560d99934034',
  46: '47721bea111a3539df5dfd7f7730280238dcc7de63823ca02b4960fa7a13c448',
  47: 'fc1c9d7d26a7ed541db4c9d251f8eea4336b702dc868f74119751ef20a8ebc4e',
  48: 'b4fe3e1a95389842995f632c0f2d58aab8c2a64e6dad56fa5f6b34f3623633f2',
  49: 'ba5250a3d0a328060f306505912782f71cf0dbe7355da93b6542379b6b34eaef',
  50: 'd8426256d3e77a69f9a06e56ab7c52dec978eb8407f50ec73122e932a58de14f',
  51: 'c689f757648d16bc24c5a2208549040af4f7b00debdabbb391f33042d90be02c',
  52: '883c35394a0f3284444b0782bfb0968390d5698f1c8d0ffffc17125fefa1c8cc',
  53: '70663daa9e04109ecd1e6bf86584114a650225d5dd23426b2f7b7f5aee62dbc9',
  54: '81a28e31566f90c0b5c0ff2c87a5a76c6a35f07b903340b1649ef7461c991cd1',
  55: 'fed468aafbf7f38ead0669987a2ef07a4e42c7ff9c31c34843583077304fd88d',
  56: '4a9efd9be38994558cd053df86ca3b5ef372bfdd31aad243f0acbf4a6d7aac08',
};

function defaultBehaviorCriteria() {
  return [
    { id: 1, label: 'مشاركة مميزة', points: 3 },
    { id: 2, label: 'مساعدة الزملاء', points: 2 },
    { id: 3, label: 'التزام بالواجبات', points: 2 },
    { id: 4, label: 'تأخر عن الحصة', points: -1 },
    { id: 5, label: 'إزعاج داخل الصف', points: -2 },
    { id: 6, label: 'نسيان الأدوات', points: -1 },
  ];
}

export function emptyDb() {
  return {
    version: 4,
    school: { name: 'مدرسة عمر المختار', code: SCHOOL_CODE, term: 'الفصل الأول' },
    users: [],
    gradeLevels: [],
    sections: [],
    subjects: [],
    assignments: [],
    timetable: [],
    grades: [],
    attendance: [],
    homework: [],
    announcements: [],
    behaviorCriteria: defaultBehaviorCriteria(),
    behaviorLog: [],
    messages: [],
    feeItems: [],
    invoices: [],
    payments: [],
  };
}

// ---------- أدوات داخلية ----------

// مولّد أرقام شبه عشوائية حتمي (mulberry32) ببذرة ثابتة
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad2 = (n) => String(n).padStart(2, '0');

// تاريخ محلي بصيغة YYYY-MM-DD (بلا انزياح منطقة زمنية)
function isoDate(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function daysFromToday(offset) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return isoDate(d);
}

// آخر n يوماً دراسياً (تخطّي الجمعة والسبت)، الأحدث أخيراً.
// يشمل اليوم الحالي إن كان يوماً دراسياً، وإلا يبدأ من آخر يوم دراسي.
function lastSchoolDays(n) {
  const days = [];
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  while (days.length < n) {
    const dow = d.getDay(); // 0=الأحد ... 5=الجمعة 6=السبت
    if (dow !== 5 && dow !== 6) days.push(isoDate(d));
    d.setDate(d.getDate() - 1);
  }
  return days.reverse();
}

// ---------- البيانات التجريبية ----------

const TEACHER_NAMES = [
  'أستاذ سامر الحلبي', 'أستاذة رنا القاضي', 'أستاذ كريم النجار',
  'أستاذة هبة السالم', 'أستاذ طارق العمر', 'أستاذة لمى الحداد',
  'أستاذ يوسف الراشد',
];

const STUDENT_NAMES = [
  'أحمد الشامي', 'سارة الحلبي', 'عمر القاضي', 'نور الهدى سالم',
  'يوسف النجار', 'مريم الحداد', 'خالد العمر', 'ليان الراشد',
  'زياد الحمصي', 'رنا الشامي', 'كريم السالم', 'هيا القاضي',
  'طارق النجار', 'دينا الحداد', 'سامر العمر', 'جنى الراشد',
  'فارس الحمصي', 'تالا الشامي', 'رامي السالم', 'لمى القاضي',
  'نادر النجار', 'ريم الحداد', 'باسل العمر', 'سلمى الراشد',
  'جاد الحمصي', 'آية الشامي', 'حسن السالم', 'منى القاضي',
  'وليد النجار', 'فرح الحداد', 'عمار العمر', 'دانا الراشد',
  'سيف الحمصي', 'رولا الشامي', 'ماجد السالم', 'هالة القاضي',
];

const PARENT_NAMES = [
  'أبو أحمد الشامي', 'أم سارة الحلبي', 'أبو عمر القاضي', 'أم نور سالم',
  'أبو يوسف النجار', 'أم مريم الحداد', 'أبو خالد العمر', 'أم ليان الراشد',
  'أبو زياد الحمصي', 'أم رنا الشامي', 'أبو كريم السالم', 'أم هيا القاضي',
];

const AVATARS = ['🦁', '🦊', '🐼', '🦉', '🐯', '🦒', '🐺', '🦓', '🐘', '🦩', '🐢', '🦜', '🐬', '🦔', '🐿️', '🦚'];

// معرّفات المستخدمين التجريبيين
const principalId = 1;
const teacherId = (i) => 2 + i; // i: 0..6  => 2..8
const studentId = (i) => 9 + i; // i: 0..35 => 9..44
const parentId = (i) => 45 + i; // i: 0..11 => 45..56

export function demoDb() {
  const rnd = mulberry32(20261231);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const db = emptyDb();

  // الصفوف والشعب
  db.gradeLevels = [
    { id: 1, name: 'الصف الخامس', stage: 'ابتدائي' },
    { id: 2, name: 'الصف السادس', stage: 'ابتدائي' },
    { id: 3, name: 'الصف السابع', stage: 'متوسط' },
  ];
  const sectionDefs = [
    [11, 1, 'أ'], [12, 1, 'ب'],
    [13, 2, 'أ'], [14, 2, 'ب'],
    [15, 3, 'أ'], [16, 3, 'ب'],
  ];
  db.sections = sectionDefs.map(([id, gradeId, name], i) => ({
    id, gradeId, name, homeroomTeacherId: teacherId(i),
  }));

  // المواد
  db.subjects = [
    { id: 21, name: 'الرياضيات', icon: '➗' },
    { id: 22, name: 'اللغة العربية', icon: '📖' },
    { id: 23, name: 'اللغة الإنجليزية', icon: '🔤' },
    { id: 24, name: 'العلوم', icon: '🔬' },
    { id: 25, name: 'الاجتماعيات', icon: '🌍' },
    { id: 26, name: 'الحاسوب', icon: '💻' },
  ];

  // إسناد معلم×مادة×شعبة بنمط لاتيني آمن بلا أي تعارض:
  // مادة الشعبة s في الحصة (day, period) هي m = (s + period + day) mod 6،
  // فيكون r = (m - s) mod 6 = (period + day) mod 6 ثابتاً لكل الشعب في الحصة نفسها.
  // معلّم المادة m في الشعبة s هو teacherIdx = (2s + r) mod 7،
  // وقيم 2s mod 7 متمايزة لـ s=0..5، فلا يتكرر معلّم في الحصة نفسها أبداً،
  // والمواد متمايزة بين الشعب أيضاً. التوزيع متوازن: 5–6 إسنادات لكل معلّم.
  const teacherFor = (sectionIdx, subjectIdx) => {
    const r = (((subjectIdx - sectionIdx) % 6) + 6) % 6;
    return teacherId((2 * sectionIdx + r) % 7);
  };
  let assignmentSeq = 100;
  db.sections.forEach((section, sIdx) => {
    db.subjects.forEach((subject, mIdx) => {
      db.assignments.push({
        id: ++assignmentSeq,
        teacherId: teacherFor(sIdx, mIdx),
        subjectId: subject.id,
        sectionId: section.id,
      });
    });
  });

  // الجدول الأسبوعي: الأحد–الخميس، 5 حصص يومياً لكل شعبة (150 حصة، صفر تعارض)
  let timetableSeq = 200;
  for (let day = 0; day <= 4; day++) {
    for (let period = 1; period <= 5; period++) {
      db.sections.forEach((section, sIdx) => {
        const mIdx = (sIdx + period + day) % 6;
        db.timetable.push({
          id: ++timetableSeq,
          sectionId: section.id,
          day,
          period,
          subjectId: db.subjects[mIdx].id,
          teacherId: teacherFor(sIdx, mIdx),
        });
      });
    }
  }

  // المستخدمون
  const mkUser = (id, name, email, role, extra = {}) => ({
    id, name, email,
    salt: `demo${id}`,
    passwordHash: DEMO_HASHES[id],
    role,
    sectionId: null,
    childIds: [],
    status: 'active',
    avatar: '🦁',
    ...extra,
  });

  db.users.push(mkUser(principalId, 'المدير وليد الحلبي', 'principal@omar.school', 'principal', { avatar: '🦁' }));
  TEACHER_NAMES.forEach((name, i) => {
    db.users.push(mkUser(teacherId(i), name, `teacher${i + 1}@omar.school`, 'teacher', { avatar: AVATARS[i % AVATARS.length] }));
  });
  STUDENT_NAMES.forEach((name, i) => {
    const section = db.sections[Math.floor(i / 6)]; // 6 طلاب لكل شعبة
    db.users.push(mkUser(studentId(i), name, `student${i + 1}@omar.school`, 'student', {
      sectionId: section.id,
      avatar: AVATARS[(i + 3) % AVATARS.length],
    }));
  });
  PARENT_NAMES.forEach((name, i) => {
    // أول 6 أولياء لهم ابنان، والباقي ابن واحد (يغطي الطلاب 1–18)
    const childIds = i < 6
      ? [studentId(i * 2), studentId(i * 2 + 1)]
      : [studentId(i + 6)];
    db.users.push(mkUser(parentId(i), name, `parent${i + 1}@omar.school`, 'parent', {
      childIds,
      avatar: AVATARS[(i + 7) % AVATARS.length],
    }));
  });

  const students = db.users.filter((u) => u.role === 'student');
  const sectionIdxOf = (student) => db.sections.findIndex((s) => s.id === student.sectionId);

  // الدرجات: لكل طالب في كل مادة مذاكرة (وزن1) + امتحان (وزن2) + نشاط (وزن1)
  const assessments = [
    { type: 'مذاكرة', title: 'مذاكرة الفصل الأول', maxScore: 20, weight: 1, offset: -24 },
    { type: 'امتحان', title: 'امتحان منتصف الفصل', maxScore: 50, weight: 2, offset: -12 },
    { type: 'نشاط', title: 'نشاط صفي', maxScore: 10, weight: 1, offset: -4 },
  ];
  let gradeSeq = 1000;
  students.forEach((student) => {
    const ability = 55 + rnd() * 42; // مستوى ثابت نسبياً لكل طالب
    db.subjects.forEach((subject, mIdx) => {
      assessments.forEach((a) => {
        const pct = Math.min(100, Math.max(45, ability + (rnd() * 20 - 12)));
        db.grades.push({
          id: ++gradeSeq,
          studentId: student.id,
          subjectId: subject.id,
          type: a.type,
          title: a.title,
          score: Math.round((pct / 100) * a.maxScore),
          maxScore: a.maxScore,
          weight: a.weight,
          note: '',
          date: daysFromToday(a.offset - Math.floor(rnd() * 3)),
          teacherId: teacherFor(sectionIdxOf(student), mIdx),
        });
      });
    });
  });

  // الحضور: آخر 10 أيام دراسية
  const schoolDays = lastSchoolDays(10);
  let attSeq = 2000;
  students.forEach((student) => {
    schoolDays.forEach((date) => {
      const r = rnd();
      const status = r < 0.86 ? 'حاضر' : r < 0.91 ? 'غائب' : r < 0.96 ? 'متأخر' : 'بعذر';
      db.attendance.push({ id: ++attSeq, studentId: student.id, date, status });
    });
  });

  // الواجبات: واجبان لكل شعبة، مواعيد ماضية وقادمة، إنجاز جزئي
  const homeworkTitles = [
    ['حل تمارين الكتاب صفحة ٤٢', 'إتمام التمارين من ١ إلى ٨ مع إظهار خطوات الحل.'],
    ['قراءة درس الغد وتحضير الأسئلة', 'قراءة الدرس مرة واحدة وكتابة سؤالين حوله.'],
    ['كتابة فقرة قصيرة', 'فقرة من ثمانية أسطر بخط واضح في الدفتر.'],
    ['مراجعة مفردات الوحدة', 'حفظ عشر مفردات جديدة وكتابة جملة على كل منها.'],
    ['رسم خريطة ذهنية للدرس', 'خريطة ذهنية تلخص أفكار الدرس الرئيسة.'],
    ['إتمام نشاط المختبر', 'تسجيل ملاحظات التجربة والإجابة عن أسئلة النشاط.'],
  ];
  const dueOffsets = [-3, 2, -1, 4, 1, 6, -2, 3, 0, 5, -4, 7];
  db.sections.forEach((section, sIdx) => {
    for (let k = 0; k < 2; k++) {
      const n = sIdx * 2 + k;
      const mIdx = n % 6;
      const members = students.filter((st) => st.sectionId === section.id);
      const doneRatio = dueOffsets[n] < 0 ? 0.75 : 0.35;
      db.homework.push({
        id: 301 + n,
        sectionId: section.id,
        subjectId: db.subjects[mIdx].id,
        teacherId: teacherFor(sIdx, mIdx),
        title: homeworkTitles[n % homeworkTitles.length][0],
        details: homeworkTitles[n % homeworkTitles.length][1],
        dueDate: daysFromToday(dueOffsets[n]),
        doneBy: members.filter(() => rnd() < doneRatio).map((st) => st.id),
      });
    }
  });

  // الإعلانات: جماهير متنوعة وواحد مثبّت
  db.announcements = [
    { id: 401, authorId: principalId, title: 'أهلاً بكم في الفصل الأول', body: 'نرحب بجميع طلابنا وأولياء أمورهم، ونتمنى عاماً دراسياً موفقاً مليئاً بالجد والاجتهاد.', audience: 'all', targetId: null, pinned: true, date: daysFromToday(-20) },
    { id: 402, authorId: principalId, title: 'اجتماع المعلمين الأسبوعي', body: 'يُعقد اجتماع المعلمين يوم الاثنين بعد الحصة الأخيرة في قاعة الاجتماعات.', audience: 'teachers', targetId: null, pinned: false, date: daysFromToday(-2) },
    { id: 403, authorId: principalId, title: 'لقاء أولياء الأمور', body: 'ندعو أولياء الأمور الكرام إلى لقاء تعريفي بخطة الفصل الأول ومتابعة مستويات الأبناء.', audience: 'parents', targetId: null, pinned: false, date: daysFromToday(-5) },
    { id: 404, authorId: teacherId(0), title: 'مسابقة الرياضيات الذهنية', body: 'تُقام مسابقة الحساب الذهني بين الشعب الأسبوع القادم، والتسجيل عند رائد الشعبة.', audience: 'students', targetId: null, pinned: false, date: daysFromToday(-1) },
    { id: 405, authorId: teacherId(3), title: 'رحلة علمية للصف السابع', body: 'رحلة علمية لطلاب الصف السابع إلى متحف العلوم، يرجى إحضار موافقة ولي الأمر.', audience: 'grade', targetId: 3, pinned: false, date: daysFromToday(-3) },
    { id: 406, authorId: teacherId(1), title: 'تذكير لشعبة الخامس أ', body: 'يرجى إحضار دفتر التعبير غداً لتصحيح موضوع الإنشاء.', audience: 'section', targetId: 11, pinned: false, date: daysFromToday(0) },
    { id: 407, authorId: principalId, title: 'مواعيد تسديد الأقساط', body: 'يمكن تسديد قسط الفصل الأول في مكتب الإدارة خلال الدوام الرسمي.', audience: 'parents', targetId: null, pinned: false, date: daysFromToday(-7) },
  ];

  // السلوك: 36 قيداً، بعضها داخلي وبعضها ظاهر لأولياء الأمور
  const behaviorNotes = ['', 'أحسنت، استمر', 'لوحظ تحسن واضح', 'تم التنبيه شفهياً', 'مثال يحتذى به'];
  for (let i = 0; i < 36; i++) {
    const student = students[Math.floor(rnd() * students.length)];
    const criterion = pick(db.behaviorCriteria);
    db.behaviorLog.push({
      id: 501 + i,
      studentId: student.id,
      criterionId: criterion.id,
      points: criterion.points,
      note: pick(behaviorNotes),
      visibility: rnd() < 0.5 ? 'parents' : 'internal',
      teacherId: teacherId(Math.floor(rnd() * 7)),
      date: daysFromToday(-Math.floor(rnd() * 14)),
    });
  }

  // الرسائل: استفسارات بعضها مردود وبعضها بلا رد
  db.messages = [
    { id: 601, senderId: parentId(0), teacherId: teacherId(0), subjectId: 21, body: 'السلام عليكم، هل يمكن تزويدي بملخص دروس الرياضيات لهذا الأسبوع؟', reply: 'وعليكم السلام، أرسلت الملخص مع ابنك اليوم، وأنا جاهز لأي استفسار.', date: daysFromToday(-3) },
    { id: 602, senderId: parentId(2), teacherId: teacherId(1), subjectId: 22, body: 'ابني يجد صعوبة في الإعراب، ما النصيحة المناسبة لمتابعته في البيت؟', reply: '', date: daysFromToday(-1) },
    { id: 603, senderId: parentId(4), teacherId: teacherId(3), subjectId: 24, body: 'هل ستُعاد مذاكرة العلوم لمن غاب بعذر؟', reply: 'نعم، ستكون الإعادة يوم الخميس في الحصة الأخيرة.', date: daysFromToday(-6) },
    { id: 604, senderId: studentId(6), teacherId: teacherId(2), subjectId: 23, body: 'أستاذ، لم أفهم قاعدة المضارع المستمر، هل يمكن إعادة شرحها؟', reply: '', date: daysFromToday(0) },
    { id: 605, senderId: parentId(7), teacherId: null, subjectId: null, body: 'أود الاستفسار عن إمكانية تقسيط قسط الفصل على دفعتين.', reply: 'لا مانع، تفضل بمراجعة مكتب الإدارة لترتيب الدفعات.', date: daysFromToday(-4) },
    { id: 606, senderId: parentId(9), teacherId: teacherId(5), subjectId: 26, body: 'هل يحتاج ابني إلى حاسوب في البيت لإتمام واجبات الحاسوب؟', reply: '', date: daysFromToday(-2) },
  ];

  // الرسوم والفواتير والدفعات (بالدولار $)
  db.feeItems = [
    { id: 701, name: 'قسط الفصل الأول', amount: 300, gradeId: null },
    { id: 702, name: 'رسوم النقل', amount: 80, gradeId: null },
    { id: 703, name: 'رسوم الأنشطة', amount: 40, gradeId: null },
  ];
  let invSeq = 800;
  let paySeq = 900;
  let receiptSeq = 1000;
  const methods = ['نقداً', 'تحويل', 'بطاقة'];
  students.forEach((student, i) => {
    const items = [db.feeItems[0]];
    if (i % 2 === 0) items.push(db.feeItems[i % 4 === 0 ? 1 : 2]); // نصف الطلاب بند ثانٍ
    items.forEach((item, k) => {
      const discount = item.id === 701 && i % 5 === 0 ? 30 : 0; // خصم لبعضهم
      const invoice = {
        id: ++invSeq,
        studentId: student.id,
        feeItemId: item.id,
        title: item.name,
        amount: item.amount,
        discount,
        date: daysFromToday(-40),
        dueDate: daysFromToday(15),
      };
      db.invoices.push(invoice);
      // نمط دفع متنوع: كامل / جزئي / بلا دفع
      const net = item.amount - discount;
      const pattern = (i + k) % 4;
      if (pattern === 0 || pattern === 2) {
        db.payments.push({ id: ++paySeq, invoiceId: invoice.id, amount: net, date: daysFromToday(-30 + (i % 10)), method: methods[i % 3], receiptNo: `R-${++receiptSeq}` });
      } else if (pattern === 1) {
        db.payments.push({ id: ++paySeq, invoiceId: invoice.id, amount: Math.round(net / 2), date: daysFromToday(-20 + (i % 10)), method: methods[(i + 1) % 3], receiptNo: `R-${++receiptSeq}` });
      }
      // pattern === 3: بلا دفع
    });
  });

  return db;
}

// ---------- الترحيل من v3 ----------

const ROLES = ['principal', 'teacher', 'student', 'parent'];
const ATTENDANCE_STATUSES = ['حاضر', 'غائب', 'متأخر', 'بعذر'];
const SUBJECT_ICONS = ['📚', '➗', '📖', '🔤', '🔬', '🌍', '💻', '🎨', '⚽'];

const asArray = (v) => (Array.isArray(v) ? v : []);
const asNumber = (v, fallback) => (Number.isFinite(Number(v)) ? Number(v) : fallback);
const asString = (v, fallback = '') => (typeof v === 'string' ? v : fallback);

// معرّف رقمي صحيح موجب من قيمة قديمة (رقم أو نص رقمي)، وإلا null
const asId = (v) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};

// مُعيد ترقيم: يحفظ المعرّفات الرقمية الصالحة غير المكررة،
// ويمنح أرقاماً جديدة لما عداها، مع خريطة من المعرّف القديم إلى الجديد
function makeIdRemapper(startAt = 1) {
  const map = new Map();
  const used = new Set();
  let next = startAt;
  const fresh = () => {
    while (used.has(next)) next++;
    used.add(next);
    return next++;
  };
  return {
    assign(oldId) {
      const key = String(oldId ?? '');
      if (map.has(key)) return map.get(key);
      const numeric = asId(oldId);
      const id = numeric !== null && !used.has(numeric) ? (used.add(numeric), numeric) : fresh();
      map.set(key, id);
      return id;
    },
    lookup(oldId) {
      if (oldId === null || oldId === undefined || oldId === '') return null;
      const key = String(oldId);
      if (map.has(key)) return map.get(key);
      const numeric = asId(oldId);
      return numeric !== null && used.has(numeric) ? numeric : null;
    },
  };
}

export function migrateV3(old) {
  const db = emptyDb();
  if (!old || typeof old !== 'object') return db;

  if (old.school && typeof old.school === 'object') {
    db.school = {
      name: asString(old.school.name, db.school.name) || db.school.name,
      code: asString(old.school.code, SCHOOL_CODE) || SCHOOL_CODE,
      term: asString(old.school.term, db.school.term) || db.school.term,
    };
  }

  // المستخدمون: الحفاظ على salt/passwordHash والأدوار كما هي، والمعرّفات رقمية
  const userIds = makeIdRemapper(1);
  const rawUsers = asArray(old.users);
  rawUsers.forEach((u) => userIds.assign(u?.id));
  db.users = rawUsers.map((u) => ({
    id: userIds.lookup(u?.id),
    name: asString(u?.name),
    email: asString(u?.email),
    salt: asString(u?.salt),
    passwordHash: asString(u?.passwordHash),
    role: ROLES.includes(u?.role) ? u.role : 'student',
    sectionId: null,
    childIds: asArray(u?.childIds).map((x) => userIds.lookup(x)).filter((x) => x !== null),
    status: u?.status === 'pending' ? 'pending' : 'active',
    avatar: asString(u?.avatar) || '🦁',
  }));

  // المواد: تُنشأ من نصوص المواد في درجات v3 (وأي قائمة مواد موجودة)
  const subjectByName = new Map();
  const ensureSubject = (name) => {
    const clean = asString(name).trim() || 'مادة عامة';
    if (!subjectByName.has(clean)) {
      const subject = {
        id: 21 + subjectByName.size,
        name: clean,
        icon: SUBJECT_ICONS[subjectByName.size % SUBJECT_ICONS.length],
      };
      subjectByName.set(clean, subject);
      db.subjects.push(subject);
    }
    return subjectByName.get(clean);
  };
  asArray(old.subjects).forEach((s) => ensureSubject(typeof s === 'string' ? s : s?.name));

  const gradeIds = makeIdRemapper(1001);
  db.grades = asArray(old.grades).map((g) => ({
    id: gradeIds.assign(g?.id),
    studentId: userIds.lookup(g?.studentId),
    subjectId: ensureSubject(g?.subject ?? g?.subjectName ?? g?.subjectId).id,
    type: asString(g?.type) || 'تقييم',
    title: asString(g?.title) || asString(g?.type) || 'تقييم',
    score: asNumber(g?.score, 0),
    maxScore: asNumber(g?.maxScore, 100) || 100,
    weight: asNumber(g?.weight, 1) || 1,
    note: asString(g?.note),
    date: asString(g?.date),
    teacherId: userIds.lookup(g?.teacherId),
  }));

  const attendanceIds = makeIdRemapper(2001);
  db.attendance = asArray(old.attendance).map((a) => ({
    id: attendanceIds.assign(a?.id),
    studentId: userIds.lookup(a?.studentId),
    date: asString(a?.date),
    status: ATTENDANCE_STATUSES.includes(a?.status) ? a.status : 'حاضر',
  }));

  const principal = db.users.find((u) => u.role === 'principal');
  const announcementIds = makeIdRemapper(401);
  db.announcements = asArray(old.announcements).map((a) => ({
    id: announcementIds.assign(a?.id),
    authorId: userIds.lookup(a?.authorId) ?? principal?.id ?? null,
    title: asString(a?.title),
    body: asString(a?.body),
    audience: 'all',
    targetId: null,
    pinned: Boolean(a?.pinned),
    date: asString(a?.date),
  }));

  const messageIds = makeIdRemapper(601);
  db.messages = asArray(old.messages).map((m) => ({
    id: messageIds.assign(m?.id),
    senderId: userIds.lookup(m?.senderId),
    teacherId: userIds.lookup(m?.teacherId),
    subjectId: (m?.subject || m?.subjectName) ? ensureSubject(m.subject ?? m.subjectName).id : null,
    body: asString(m?.body),
    reply: asString(m?.reply),
    date: asString(m?.date),
  }));

  return db;
}
