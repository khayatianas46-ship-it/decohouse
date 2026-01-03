<?php
// Returns all produits as JSON
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/db.php';

try {
    $stmt = $pdo->query('SELECT id, title, price, stock, category, description, img FROM produits ORDER BY id ASC');
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Map DB fields to the admin front-end shape
    $products = array_map(function($r) {
        return [
            'id' => (int)$r['id'],
            'nom' => $r['title'],
            'categorie' => $r['category'],
            'prix' => (float)$r['price'],
            'stock' => (int)$r['stock'],
            'description' => $r['description'],
            'image' => $r['img']
        ];
    }, $rows);

    echo json_encode($products, JSON_UNESCAPED_UNICODE);
    exit;
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'DB error', 'message' => $e->getMessage()]);
    exit;
}

?>
