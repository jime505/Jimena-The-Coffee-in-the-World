<?php
require 'conexion.php';
$raw = file_get_contents("php://input");
$data = json_decode($raw, true);
$accion = $_GET['accion'] ?? '';

if ($accion === 'registro') {
    if (!$data) {
        echo json_encode(["status" => "error", "mensaje" => "No se recibieron datos del formulario."]);
        exit;
    }

    $stmt = $conn->prepare("INSERT INTO clientes (nombre, telefono, direccion, email, pass) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("sssss", $data['nombre'], $data['telefono'], $data['direccion'], $data['email'], $data['pass']);
    
    if ($stmt->execute()) {
        echo json_encode(["status" => "ok", "mensaje" => "¡Registro exitoso! Tu cuenta está pendiente de aprobación por el Administrador."]);
    } else {
        echo json_encode(["status" => "error", "mensaje" => "Error al registrar (verifica que el correo no esté repetido): " . $stmt->error]);
    }
}

elseif ($accion === 'login_cliente') {
    $stmt = $conn->prepare("SELECT id, nombre, telefono, direccion, email, aprobado FROM clientes WHERE email = ? AND pass = ?");
    $stmt->bind_param("ss", $data['email'], $data['pass']);
    $stmt->execute();
    $res = $stmt->get_result();

    if ($cliente = $res->fetch_assoc()) {
        if ($cliente['aprobado'] == 0) {
            echo json_encode(["status" => "error", "mensaje" => "Tu cuenta aún no ha sido aprobada por el Administrador."]);
        } else {
            echo json_encode(["status" => "ok", "cliente" => $cliente]);
        }
    } else {
        echo json_encode(["status" => "error", "mensaje" => "Correo o contraseña incorrectos."]);
    }
}

elseif ($accion === 'listar_clientes') {
    $res = $conn->query("SELECT id, nombre, telefono, direccion, email, aprobado FROM clientes ORDER BY id DESC");
    echo json_encode($res ? $res->fetch_all(MYSQLI_ASSOC) : []);
}

elseif ($accion === 'aprobar_cliente') {
    $id = intval($data['id']);
    $conn->query("UPDATE clientes SET aprobado = 1 WHERE id = $id");
    echo json_encode(["status" => "ok"]);
}
?>