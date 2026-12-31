# رفع التعديلات إلى GitHub بحسابك المتعاون

مالك المستودع هو `saharahmeed6-source` وأنت متعاون بحساب `thaair12330-rgb`،
لذلك ترفع أنت التعديلات من جهازك بحسابك. عندك طريقتان، اختر واحدة:

## الطريقة الأولى: من نسخة ZIP الكاملة (الأسهل)

ملف ZIP المسلّم يحتوي مجلد `.git` والفرع المحلي `complete-durar-cafe`
بكل commits المراحل فوق آخر commit أصلي `8ce3aec`.

1. فك ضغط ZIP وافتح الطرفية داخل مجلد المشروع.
2. تأكد أنك على الفرع الصحيح وأن الـ commits موجودة:

   ```bash
   git branch --show-current
   git log --oneline 8ce3aec..HEAD
   ```

3. ارفع الفرع إلى المستودع بحسابك (سيطلب Git تسجيل الدخول إلى GitHub
   عند أول رفع):

   ```bash
   git push -u origin complete-durar-cafe
   ```

4. من صفحة المستودع على GitHub افتح **Pull Request** من فرع
   `complete-durar-cafe` إلى `main` وادمجه، أو إن أردت نقل الـ commits
   إلى `main` مباشرة وكان `main` لم يتغير منذ `8ce3aec`:

   ```bash
   git push origin complete-durar-cafe:main
   ```

## الطريقة الثانية: من ملف Git bundle

إذا كانت عندك نسخة أصلية من المستودع على جهازك:

```bash
git clone https://github.com/saharahmeed6-source/DURAR-Cafe.git
cd DURAR-Cafe
git fetch /path/to/DURAR-Cafe-complete.bundle complete-durar-cafe:complete-durar-cafe
git log --oneline 8ce3aec..complete-durar-cafe
git push -u origin complete-durar-cafe
```

استبدل `/path/to/` بمسار ملف الـ bundle الفعلي على جهازك.
الـ bundle مبني فوق `8ce3aec`، لذلك يجب أن تكون نسختك الأصلية تحتوي
هذا الـ commit (وهو آخر commit في `main` وقت تجهيز النسخة).

## ملاحظات

- الـ commits ستبقى كما هي بأسمائها وترتيبها في الطريقتين.
- لا ترفع ملفات `node_modules` أو `dist` أو `.env`؛ هي مستثناة في
  `.gitignore` أصلاً.
- بعد الرفع، تأكد من صفحة المستودع أن الفرع أو الـ Pull Request ظهر،
  ثم أخبر الدكتورة إن لزم.
