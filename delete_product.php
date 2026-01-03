<?php
require_once __DIR__ . '/db.php';

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
if ($id <= 0) {
    http_response_code(400);
    echo 'Invalid id';
    exit;
}

try {
    $stmt = $pdo->prepare('DELETE FROM produits WHERE id = :id');
    $stmt->execute([':id' => $id]);
    header('Location: admin.html?delete=success');
    exit;
} catch (PDOException $e) {
    http_response_code(500);
    echo 'DB error: ' . htmlspecialchars($e->getMessage());
    exit;
}
?>