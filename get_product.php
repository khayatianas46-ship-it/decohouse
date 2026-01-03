<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/db.php';

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
if ($id <= 0) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid id']);
    exit;
}

try {
    $stmt = $pdo->prepare('SELECT id, title, price, stock, category, description, img FROM produits WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $id]);
    $r = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$r) {
        http_response_code(404);
        echo json_encode(['error' => 'Not found']);
        exit;
    }

    $product = [
        'id' => (int)$r['id'],
        'nom' => $r['title'],
        'categorie' => $r['category'],
        'prix' => (float)$r['price'],
        'stock' => (int)$r['stock'],
        'description' => $r['description'],
        'image' => $r['img']
    ];

    echo json_encode($product, JSON_UNESCAPED_UNICODE);
    exit;
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'DB error', 'message' => $e->getMessage()]);
    exit;
}
?>