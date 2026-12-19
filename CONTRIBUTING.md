# دليل العمل على المشروع عبر GitHub

وفق دليل التعاون الذي أرسله المدرّس: لا نعمل مباشرة على فرع `main`،
بل كل مهمة على فرع خاص ثم Pull Request للمراجعة والدمج.

## خطوات العمل
1. قبول دعوة المدرّس أو صاحب المستودع إن وجدت.
2. تثبيت Git من git-scm.com، وضبط الاسم والبريد:
   `git config --global user.name "Your Name"` و
   `git config --global user.email "your.email@example.com"`
3. تنزيل المشروع: `git clone <رابط المستودع>` ثم الدخول إلى مجلده.
4. إنشاء ملف البيئة من المثال: انسخ `.env.example` إلى `.env` وضع معرف Google.
5. التشغيل محلياً: `npm install` ثم `npm run dev`
6. إنشاء فرع للمهمة بنمط موحد: `feature/الاسم-المهمة` أو `fix/الاسم-المشكلة`،
   مثال: `git checkout -b feature/hamza-grades-page`
7. بعد التعديل: `git status` ثم `git add .` ثم
   `git commit -m "Add grades page"` برسالة قصيرة واضحة تصف ما أُنجز.
8. الرفع: `git push -u origin feature/hamza-grades-page`
9. فتح Pull Request من صفحة المستودع بعنوان ووصف مختصر لما أُنجز، وإخبار المدرّس.
10. بعد دمج تعديلات الآخرين: `git checkout main` ثم `git pull` ثم العودة للفرع ودمج main فيه.
    عند ظهور تعارض (Conflict) يُفتح الملف ويُختار الصحيح وتُحذف علامات التعارض ثم يُرفع الحل.

## تنظيم العمل
- **Issues:** قائمة المهام المطلوبة وإسنادها لكل طالب.
- **Projects:** لوحة Kanban لمتابعة التقدم (To do / In progress / Done).
- **README.md:** شرح المشروع وطريقة التشغيل وقواعد المساهمة.
- بدائل أسهل: GitHub Desktop للأزرار دون أوامر، أو التعديل من المتصفح للتعديلات الصغيرة،
  أو GitHub Codespaces لبيئة VS Code داخل المتصفح.
