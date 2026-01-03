<?php
// Endpoint to receive produit form POST and insert into `produits` table
// Expects POST fields: title, category, price, stock, desc, img


require_once __DIR__ . '/db.php';

// Use filter_input for safer retrieval and basic validation/casting
$title = trim(filter_input(INPUT_POST, 'title', FILTER_SANITIZE_STRING) ?? '');
$category = trim(filter_input(INPUT_POST, 'category', FILTER_SANITIZE_STRING) ?? '');
$priceRaw = filter_input(INPUT_POST, 'price');
$stockRaw = filter_input(INPUT_POST, 'stock');
$description = trim(filter_input(INPUT_POST, 'desc', FILTER_SANITIZE_FULL_SPECIAL_CHARS) ?? '');
$img = trim(filter_input(INPUT_POST, 'img', FILTER_SANITIZE_URL) ?? '');
// optional id for update
$idRaw = filter_input(INPUT_POST, 'id');
$id = $idRaw !== null && $idRaw !== '' ? (int)$idRaw : null;

$price = $priceRaw !== null && $priceRaw !== '' ? (float) $priceRaw : null;
$stock = $stockRaw !== null && $stockRaw !== '' ? (int) $stockRaw : null;

if ($title === '' || $price === null || $img === '') {
    http_response_code(400);
    echo 'Missing required fields: title, price, img are required.';
    exit;
}

try {
    if ($id) {
        // UPDATE existing product
        $stmt = $pdo->prepare('UPDATE produits SET title = :title, price = :price, stock = :stock, category = :category, description = :description, img = :img WHERE id = :id');
        $stmt->bindValue(':id', $id, PDO::PARAM_INT);
        $stmt->bindValue(':title', $title, PDO::PARAM_STR);
        $stmt->bindValue(':price', $price);
        $stmt->bindValue(':stock', $stock, PDO::PARAM_INT);
        $stmt->bindValue(':category', $category, PDO::PARAM_STR);
        $stmt->bindValue(':description', $description, PDO::PARAM_STR);
        $stmt->bindValue(':img', $img, PDO::PARAM_STR);

        $executed = $stmt->execute();
       
        if ($executed) {
            header('Location: admin.html?update=success&id=' . $id);
            exit;
        }

        http_response_code(500);
        echo 'Update failed.';
        exit;
    } else {
        // INSERT new product
        $stmt = $pdo->prepare('INSERT INTO produits (title, price, stock, category, description, img) VALUES (:title, :price, :stock, :category, :description, :img)');
        $stmt->bindValue(':title', $title, PDO::PARAM_STR);
        $stmt->bindValue(':price', $price);
        $stmt->bindValue(':stock', $stock, PDO::PARAM_INT);
        $stmt->bindValue(':category', $category, PDO::PARAM_STR);
        $stmt->bindValue(':description', $description, PDO::PARAM_STR);
        $stmt->bindValue(':img', $img, PDO::PARAM_STR);

        $executed = $stmt->execute();


        // Confirm insertion actually affected a row
        $insertId = (int)$pdo->lastInsertId();
        
        if ($executed && $insertId > 0) {
            // Redirect back to admin with success flag and id
            header('Location: admin.html?add=success&id=' . $insertId);
            exit;
        }

        // If we reach here, insertion did not create a row
        http_response_code(500);
        echo 'Insert failed (no row added).';
        exit;
    }
} catch (PDOException $e) {
    // Log detailed error for debugging (file only)
    $msg = "PDOException: " . $e->getMessage() . " | Code: " . $e->getCode() . "\n";
    http_response_code(500);
    echo 'Database error occurred. Check save_product.log for details.';
    exit;
}

?>
