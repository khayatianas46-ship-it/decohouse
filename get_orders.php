<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/db.php';

try {
    // ensure status column exists (default 'new')
    $pdo->exec("ALTER TABLE commandes ADD COLUMN IF NOT EXISTS `status` VARCHAR(50) NOT NULL DEFAULT 'new'");

    $stmt = $pdo->query('SELECT id, user_name, email, addresse, items, total, created_at, status FROM commandes ORDER BY created_at DESC');
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $result = [];
    foreach ($orders as $o) {
        $itemsCsv = $o['items'];
        $itemsArr = [];
        if ($itemsCsv !== null && $itemsCsv !== '') {
            $ids = array_filter(array_map('trim', explode(',', $itemsCsv)), function($v){ return $v !== ''; });
            // count quantities
            $counts = [];
            foreach ($ids as $id) {
                $id = (int)$id;
                if ($id <= 0) continue;
                if (!isset($counts[$id])) $counts[$id] = 0;
                $counts[$id]++;
            }

            if (!empty($counts)) {
                // fetch product names for the ids
                $placeholders = implode(',', array_fill(0, count($counts), '?'));
                $query = "SELECT id, title FROM produits WHERE id IN ($placeholders)";
                $pstmt = $pdo->prepare($query);
                $pstmt->execute(array_keys($counts));
                $names = $pstmt->fetchAll(PDO::FETCH_KEY_PAIR);

                foreach ($counts as $id => $qty) {
                    $itemsArr[] = [
                        'id' => (int)$id,
                        'quantity' => (int)$qty,
                        'title' => isset($names[$id]) ? $names[$id] : null,
                    ];
                }
            }
        }

        $result[] = [
            'id' => (int)$o['id'],
            'user_name' => $o['user_name'],
            'email' => $o['email'],
            'addresse' => $o['addresse'],
            'items' => $itemsArr,
            'total' => (float)$o['total'],
            'created_at' => $o['created_at'],
            'status' => isset($o['status']) ? $o['status'] : 'new',
        ];
    }

    echo json_encode($result);
    exit;
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
    exit;
}

?>