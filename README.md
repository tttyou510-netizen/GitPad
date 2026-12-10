# 🚀 GitPad v1.3 — Desktop Git & GitHub Control Center

<p align="center">
  <img src="./frontend/src/logogitpad.png" alt="GitPad Logo" width="120" />
</p>

**GitPad** هو تطبيق سطح مكتب متكامل ومستقل لبيئة ويندوز (Windows Desktop Application) يربط بين إدارة المستودعات المحلية (Local Git Repositories) وسيرفرات GitHub بتجربة رسمية وسريعة بدون الحاجة لتثبيت Java على جهاز المستخدم النهائي.

---

## 🌟 المميزات الرئيسية (Key Features - v1.3)

1. **دعم كامل لسطح المكتب بدون تبعيات (Zero Dependencies Executable)**:
   - حزمة مستقيمة `GitPad.exe` مدمج بها الـ JRE التلقائي عبر `jpackage`.
   - تعمل بدون إظهار أي نافذة CMD سوداء في الخلفية.

2. **إنشاء ريبو جديد فوري على GitHub ومحلياً (+ New Repo)**:
   - إنشاء المستودع على GitHub وتأطيره محلياً برابط أوتوماتيكي والتمرير التلقائي لتوكن الحساب في الذاكرة لتفادي مشاكل الـ Push على الأجهزة الجديدة.

3. **مستكشف مجلدات الويندوز الأصلي (Native Folder Picker)**:
   - اختيار مسارات الـ Workspace والمستودعات نافذة خيارات الويندوز التفاعلية بضغطة زر دون الحاجة لكتابة المسار يدوياً.

4. **البحث والدمج للتعديلات (Commit History Search & Squash)**:
   - تصفية وسجل التعديلات فورياً بالبحث.
   - دمج آخر `N` من الـ Commits بضغطة زر واحدة قبل رفعها.

5. **إدارة الـ Stashes المتعددة (Named Multiple Stashes Manager)**:
   - حفظ الـ Stashes بأسماء توضيحية، وتطبيقها (Apply) أو إسقاطها (Drop) بسهولة.

6. **مزامنة جماعية لكل المشاريع (Batch "Pull All")**:
   - تحديث وسحب التغييرات من GitHub لكافة المشاريع المحلية بنقرة واحدة.

7. **مشغلات الفتح السريع (One-Click Quick Launchers)**:
   - فتح المشروع مباشرة في **VS Code**، **IntelliJ IDEA**، **Terminal**، أو **Windows Explorer**.

8. **منقذ بورتات وسيرفرات التطوير (Dev Server Rescue / Port Killer)**:
   - كشف البورتات العالقة (`8080`, `3000`, `5173` وغيرها) وإغلاق العملية المحتكزة (`taskkill`) بنقرة زر.

---

## 📥 كيف تشغل وتوزع البرنامج للجمهور (Distribution Guide)

### 1️⃣ الرفـع للتوزيع (Uploading for Public Distribution)

تطبيق **GitPad** يُبنى كاملاً في مجلد مستقل يحتوي على ملف `GitPad.exe` بالإضافة لمجلد التبعيات الضمني `runtime/` و `app/`.

1. المجلد الجاهز للرفع مفطوط ومجهز في المسار:
   `C:\projects\gitpad\GitPad-v1.3-Windows-x64.zip` (أو مجلد `dist-windows\GitPad`).
2. **الرفع عبر GitHub Releases (الطريقة الأولى والأفضل):**
   - افتح مستودعك على GitHub واضغط على **Releases** ➔ **Draft a new release**.
   - اختر اسم إبرام الإصدار مثل `v1.3.0`.
   - ارفع الملف المعبأ: `GitPad-v1.3-Windows-x64.zip`.
   - انشر الإصدار (Publish Release).

3. **الرفع عبر Google Drive / Mega / Dropbox (الطريقة الثانية):**
   - ارفع ملف `GitPad-v1.3-Windows-x64.zip` وشارك رابط التحميل مباشرة للمستخدمين.

---

### 2️⃣ دليل التشغيل للمستخدم النهائي (End-User Instructions)

1. **فك الضغط**: قم بفك ضغط ملف `GitPad-v1.3-Windows-x64.zip` في أي مكان على جهازك (مثلاً: `C:\GitPad` أو في مجلد Downloads).
2. **التشغيل**: اضغط مرتين على `GitPad.exe`.
3. **العمل في الخلفية والتصفح**:
   - سيقوم البرنامج ببدء سيرفر الخلفية على بورت آمن `45678` وفتح المتصفح تلقائياً على `http://localhost:45678`.
4. **الإعداد المبدئي (Settings)**:
   - أدخل توكن **GitHub Personal Access Token (PAT)** أو اضغط **Login with GitHub** للربط بـ OAuth.
   - حدد مسار بيئة العمل الرئيسية (Workspace Path) مثل `C:\projects`.
5. **الإغلاق الآمن (Quit)**:
   - عند الانتهاء من استخدام البرنامج، اضغط على زر **Quit** الملون بالأحمر في أعلى الواجهة لإغلاق سيرفر الخلفية بضغطة واحدة.

---

## 🛠️ بناء البرنامج من السورس كود (Rebuilding from Source)

إذا قمت بإجراء أي تعديلات على الكود المصدري في الـ Frontend أو الـ Backend، يمكنك إعادة بناء النسخة التنفيذية في أي وقت من خلال تشغيل السكربت الموحد:

```powershell
cd C:\projects\gitpad
powershell -ExecutionPolicy Bypass -File .\build-windows.ps1
```

سيقوم السكربت تلقائياً بـ:
1. بناء واجهة React بـ Vite وإخراج حزمة الـ Static.
2. نسخ ملفات الـ Static إلى مجلد static في Spring Boot.
3. تجميع الـ Backend إلى ملف JAR مستقل.
4. تحويل الـ JAR وأيقونة `gitpad.ico` عبر `jpackage` إلى ملف `GitPad.exe` المكتمل داخل `dist-windows\GitPad\`.

---

## 🏗️ المعمارية البرمجية (System Architecture)

- **Backend**: Spring Boot 3 / Java 17 (REST APIs + JFileChooser Native Desktop integration).
- **Frontend**: React 18 + Vite + Tailwind CSS + Lucide Icons + React Hot Toast.
- **Packaging**: OpenJDK `jpackage` bundler with embedded light JRE runtime.

---

<p center="align"><b>GitPad — Crafted for Speed, Efficiency & Clean Developer Experience.</b></p>
