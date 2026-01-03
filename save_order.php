<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/db.php';

// Create commandes table matching requested schema if it doesn't exist
$pdo->exec("CREATE TABLE IF NOT EXISTS `commandes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `addresse` TEXT,
  `items` VARCHAR(2000) DEFAULT NULL,
  `total` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;");

// Read POST data
$name = trim(filter_input(INPUT_POST, 'clientName', FILTER_SANITIZE_STRING) ?? '');
$email = trim(filter_input(INPUT_POST, 'clientEmail', FILTER_SANITIZE_EMAIL) ?? '');
$address = trim(filter_input(INPUT_POST, 'clientAddress', FILTER_SANITIZE_FULL_SPECIAL_CHARS) ?? '');
$itemsRaw = filter_input(INPUT_POST, 'items');
$total = filter_input(INPUT_POST, 'total');

if ($name === '' || $email === '') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Missing customer name or email']);
    exit;
}

$itemsList = [];
$itemsDetails = []; // array of ['id' => ..., 'quantity' => ...]
if ($itemsRaw) {
    $decoded = json_decode($itemsRaw, true);
    if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
        // expect array of {id, quantity} or scalar ids
        foreach ($decoded as $it) {
            if (is_array($it) && isset($it['id'])) {
                $id = (int)$it['id'];
                $qty = isset($it['quantity']) ? (int)$it['quantity'] : 1;
                $qty = max(1, $qty);
                $itemsDetails[] = ['id' => $id, 'quantity' => $qty];
                // push id into itemsList once per quantity (e.g., 6,6)
                for ($k = 0; $k < $qty; $k++) {
                    $itemsList[] = (string)$id;
                }
            } elseif (is_scalar($it)) {
                $itemsDetails[] = ['id' => (int)$it, 'quantity' => 1];
                $itemsList[] = (string)$it;
            }
        }
    } else {
        // fallback: try to parse comma separated string of ids
        $ids = array_filter(array_map('trim', explode(',', $itemsRaw)), function($v){ return $v !== ''; });
        foreach ($ids as $id) {
            $itemsDetails[] = ['id' => (int)$id, 'quantity' => 1];
            $itemsList[] = (string)$id;
        }
    }
}

$itemsCsv = $itemsList ? implode(',', $itemsList) : null;
$totalFloat = $total !== null && $total !== '' ? (float)$total : 0.00;

try {
    // perform insert and stock updates inside a transaction
    $pdo->beginTransaction();

    $ins = $pdo->prepare('INSERT INTO commandes (user_name, email, addresse, items, total) VALUES (:user_name, :email, :addresse, :items, :total)');
    $ins->execute([
        ':user_name' => $name,
        ':email' => $email,
        ':addresse' => $address,
        ':items' => $itemsCsv,
        ':total' => $totalFloat,
    ]);

    $orderId = (int)$pdo->lastInsertId();

    // decrement stock for each item if produits table has stock
    if (!empty($itemsDetails)) {
        $upd = $pdo->prepare('UPDATE produits SET stock = GREATEST(stock - :qty, 0) WHERE id = :id');
        foreach ($itemsDetails as $it) {
            if ($it['id'] <= 0) continue;
            $upd->execute([':qty' => $it['quantity'], ':id' => $it['id']]);
        }
    }

    $pdo->commit();

    echo json_encode(['success' => true, 'order_id' => $orderId]);
    exit;
} catch (PDOException $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'DB error', 'error' => $e->getMessage()]);
    exit;
}

?>
