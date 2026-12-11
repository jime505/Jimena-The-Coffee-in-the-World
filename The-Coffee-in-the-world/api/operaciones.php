<?php
require 'conexion.php';
$data = json_decode(file_get_contents("php://input"), true);
$accion = $_GET['accion'] ?? '';

if ($accion === 'transaccion') {
    $stmt = $conn->prepare("INSERT INTO transacciones (tipo, cliente_nombre, documento, email, telefono, fecha_uso, medio_contacto, detalle_productos, total, valor_reserva, valor_abono, medio_pago) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssssssddds", 
        $data['tipo'], $data['nombre'], $data['documento'], $data['email'], 
        $data['telefono'], $data['fecha_uso'], $data['medio_contacto'], 
        $data['detalle_productos'], $data['total'], $data['valor_reserva'], 
        $data['valor_abono'], $data['medio_pago']
    );
    $stmt->execute();
    echo json_encode(["status" => "ok"]);
}

elseif ($accion === 'consulta') {
    $stmt = $conn->prepare("INSERT INTO consultas (nombre, telefono, email, detalle) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("ssss", $data['nombre'], $data['telefono'], $data['email'], $data['detalle']);
    $stmt->execute();
    echo json_encode(["status" => "ok"]);
}
?>
