<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/db.php';

$orderId = filter_input(INPUT_POST, 'order_id', FILTER_VALIDATE_INT);

if (!$orderId) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid order ID']);
    exit;
}

try {
    $stmt = $pdo->prepare('DELETE FROM commandes WHERE id = ?');
    $stmt->execute([$orderId]);
    
    echo json_encode(['success' => true, 'message' => 'Commande supprimée de la base de données.']);
    exit;
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'DB error: ' . $e->getMessage()]);
    exit;
}

?>
