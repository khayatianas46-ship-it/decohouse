<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/db.php';

$action = filter_input(INPUT_POST, 'action', FILTER_SANITIZE_STRING);
$orderId = filter_input(INPUT_POST, 'order_id', FILTER_VALIDATE_INT);

if (!$orderId || !in_array($action, ['accept', 'reject'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid action or order ID']);
    exit;
}

try {
    $newStatus = $action === 'accept' ? 'accepted' : 'rejected';
    $upd = $pdo->prepare('UPDATE commandes SET status = ? WHERE id = ?');
    $upd->execute([$newStatus, $orderId]);

    $statusLabel = $action === 'accept' ? 'acceptée' : 'rejetée';
    echo json_encode(['success' => true, 'message' => 'Commande ' . $statusLabel . '.']);
    exit;
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'DB error: ' . $e->getMessage()]);
    exit;
}

?>

