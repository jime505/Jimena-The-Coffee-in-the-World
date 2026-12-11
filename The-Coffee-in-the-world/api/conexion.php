<?php
header("Content-Type: application/json; charset=UTF-8");
$host = "127.0.0.1";
$user = "root";
$pass = ""; // Si pusiste contraseña en MySQL, escríbela aquí
$db   = "coffee_world";
$port = 3307; // Cámbialo a 3307 si tu MySQL en XAMPP usa el 3307

$conn = new mysqli($host, $user, $pass, $db, $port);
if ($conn->connect_error) {
    die(json_encode(["status" => "error", "mensaje" => "Error MySQL: " . $conn->connect_error]));
}
$conn->set_charset("utf8mb4");
?>
