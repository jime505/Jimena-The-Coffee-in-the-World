<?php
require 'conexion.php';
$accion = $_GET['accion'] ?? '';

if ($accion === 'listar') {
    $res = $conn->query("SELECT * FROM oferta ORDER BY id DESC");
    echo json_encode($res->fetch_all(MYSQLI_ASSOC));
}

elseif ($accion === 'agregar') {
    $data = json_decode(file_get_contents("php://input"), true);
    $stmt = $conn->prepare("INSERT INTO oferta (tipo, nombre, gramos, precio, img) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("sssds", $data['tipo'], $data['nombre'], $data['gramos'], $data['precio'], $data['img']);
    $stmt->execute();
    echo json_encode(["status" => "ok"]);
}
?>
