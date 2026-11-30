<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function respond(int $status, array $body): never {
    http_response_code($status);
    echo json_encode($body);
    exit;
}

// On Hostinger, public_html/api/contact.php reads these from its parent directory.
$privateDir = dirname(__DIR__, 2) . '/super-contact';
$configFile = $privateDir . '/config.php';
$autoloadFile = $privateDir . '/vendor/autoload.php';
$ready = is_file($configFile) && is_file($autoloadFile);

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    respond(200, ['available' => $ready]);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: GET, POST');
    respond(405, ['ok' => false, 'error' => 'Method not allowed.']);
}
if (!$ready) respond(503, ['ok' => false, 'error' => 'Inquiries are not available yet.']);

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST)) {
    respond(403, ['ok' => false, 'error' => 'Request not allowed.']);
}
if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'multipart/form-data')) {
    respond(400, ['ok' => false, 'error' => 'Invalid form submission.']);
}
if (($_SERVER['CONTENT_LENGTH'] ?? 0) > 6_000_000) {
    respond(413, ['ok' => false, 'error' => 'The attachment must be under 5 MB.']);
}
if (trim((string) ($_POST['company_website'] ?? '')) !== '') {
    respond(200, ['ok' => true]);
}

$name = trim((string) ($_POST['name'] ?? ''));
$email = trim((string) ($_POST['email'] ?? ''));
$subject = trim((string) ($_POST['subject'] ?? ''));
$message = trim((string) ($_POST['message'] ?? ''));
if ($name === '' || strlen($name) > 240 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254 || $subject === '' || strlen($subject) > 320 || $message === '' || strlen($message) > 20_000) {
    respond(422, ['ok' => false, 'error' => 'Please complete every field with valid details.']);
}

$attachment = $_FILES['attachment'] ?? null;
if ($attachment && $attachment['error'] !== UPLOAD_ERR_NO_FILE) {
    if ($attachment['error'] !== UPLOAD_ERR_OK || $attachment['size'] > 5_000_000 || !is_uploaded_file($attachment['tmp_name'])) {
        respond(422, ['ok' => false, 'error' => 'The attachment must be under 5 MB.']);
    }
    $allowed = [
        'application/pdf' => ['pdf'],
        'application/msword' => ['doc'],
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => ['docx'],
        'image/jpeg' => ['jpg', 'jpeg'],
        'image/png' => ['png'],
        'text/plain' => ['txt'],
    ];
    $type = (new finfo(FILEINFO_MIME_TYPE))->file($attachment['tmp_name']);
    $extension = strtolower(pathinfo($attachment['name'], PATHINFO_EXTENSION));
    if (!in_array($extension, $allowed[$type] ?? [], true)) {
        respond(422, ['ok' => false, 'error' => 'Please attach a PDF, Word document, image, or text file.']);
    }
}

// A per-IP cooldown limits automated mail without storing visitor messages.
$rateFile = sys_get_temp_dir() . '/super-contact-' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown');
$handle = fopen($rateFile, 'c+');
if (!$handle || !flock($handle, LOCK_EX)) respond(503, ['ok' => false, 'error' => 'Please try again later.']);
$last = (int) stream_get_contents($handle);
if ($last > time() - 60) {
    flock($handle, LOCK_UN);
    fclose($handle);
    respond(429, ['ok' => false, 'error' => 'Please wait a minute before sending another message.']);
}

$config = require $configFile;
require $autoloadFile;
try {
    $mail = new PHPMailer\PHPMailer\PHPMailer(true);
    $mail->isSMTP();
    $mail->Host = $config['smtp_host'];
    $mail->Port = (int) $config['smtp_port'];
    $mail->SMTPAuth = true;
    $mail->Username = $config['smtp_user'];
    $mail->Password = $config['smtp_password'];
    $mail->SMTPSecure = $mail->Port === 465 ? PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_SMTPS : PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
    $mail->CharSet = 'UTF-8';
    $mail->setFrom($config['smtp_user'], 'Super! Website');
    $mail->addAddress($config['recipient']);
    $mail->addReplyTo($email, $name);
    $mail->Subject = 'Website inquiry: ' . $subject;
    $mail->Body = "Name: {$name}\nEmail: {$email}\nSubject: {$subject}\n\n{$message}";
    if ($attachment && $attachment['error'] === UPLOAD_ERR_OK) {
        $mail->addAttachment($attachment['tmp_name'], basename($attachment['name']));
    }
    $mail->send();
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, (string) time());
    fflush($handle);
    respond(200, ['ok' => true]);
} catch (Throwable $error) {
    error_log('Super contact mail failed: ' . $error->getMessage());
    respond(503, ['ok' => false, 'error' => 'The message could not be sent. Please try again later.']);
} finally {
    flock($handle, LOCK_UN);
    fclose($handle);
}
