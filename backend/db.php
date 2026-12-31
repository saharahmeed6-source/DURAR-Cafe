<?php
// إعدادات الاتصال بقاعدة البيانات.
// القيم الافتراضية مناسبة لـ XAMPP المحلي (المستخدم root وبدون كلمة مرور).
// يمكن تجاوزها بمتغيرات بيئة عند الحاجة دون تعديل الكود.
$dbHost = getenv('DB_HOST') ?: 'localhost';
$dbUser = getenv('DB_USER') ?: 'root';
$dbPassword = getenv('DB_PASSWORD') !== false ? getenv('DB_PASSWORD') : '';
$dbName = getenv('DB_NAME') ?: 'durar_cafe';
$dbPort = (int) (getenv('DB_PORT') ?: 3306);

mysqli_report(MYSQLI_REPORT_OFF);
$conn = @new mysqli($dbHost, $dbUser, $dbPassword, $dbName, $dbPort);

if ($conn->connect_errno) {
    http_response_code(500);
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode([
        'success' => false,
        'message' => 'تعذر الاتصال بقاعدة البيانات. تأكد من تشغيل MySQL واستيراد ملف SQL.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$conn->set_charset('utf8mb4');
