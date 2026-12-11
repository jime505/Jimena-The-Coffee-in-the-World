CREATE DATABASE IF NOT EXISTS coffee_world CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE coffee_world;

-- Tabla de Clientes
CREATE TABLE IF NOT EXISTS clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    telefono VARCHAR(30) NOT NULL,
    direccion VARCHAR(200) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    pass VARCHAR(255) NOT NULL,
    aprobado TINYINT(1) DEFAULT 0
);

-- Tabla de Oferta Disponible (Productos y Servicios)
CREATE TABLE IF NOT EXISTS oferta (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('producto', 'servicio') NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    gramos VARCHAR(100) NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    img TEXT NOT NULL
);

-- Tabla de Ventas y Reservas
CREATE TABLE IF NOT EXISTS transacciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('venta', 'reserva') NOT NULL,
    cliente_nombre VARCHAR(150) NOT NULL,
    documento VARCHAR(50) NOT NULL,
    email VARCHAR(120) NOT NULL,
    telefono VARCHAR(30) NOT NULL,
    fecha_uso DATE NOT NULL,
    medio_contacto VARCHAR(50) NOT NULL,
    detalle_productos TEXT NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    valor_reserva DECIMAL(10, 2) DEFAULT 0,
    valor_abono DECIMAL(10, 2) DEFAULT 0,
    medio_pago VARCHAR(50) DEFAULT 'Pendiente',
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Consultas
CREATE TABLE IF NOT EXISTS consultas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    telefono VARCHAR(30) NOT NULL,
    email VARCHAR(120) NOT NULL,
    detalle TEXT NOT NULL,
    fecha_consulta TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Datos de prueba iniciales
INSERT INTO clientes (nombre, telefono, direccion, email, pass, aprobado) VALUES
('María Gómez', '3001234567', 'Calle 10 # 5-20', 'cliente@correo.com', '1234', 1);

INSERT INTO oferta (tipo, nombre, gramos, precio, img) VALUES
('producto', 'Café Origen Colombia Supremo', '500g - Tostión Media', 38000, 'https://unsplash.com'),
('producto', 'Café Especial Geisha', '250g - Tostión Clara', 55000, 'https://unsplash.com'),
('servicio', 'Cata Profesional de Cafés Especiales', 'Duración: 2 Horas', 85000, 'https://unsplash.com');
