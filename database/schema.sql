DROP DATABASE IF EXISTS cadena_hoteles_db;
CREATE DATABASE cadena_hoteles_db
  CHARACTER SET utf8mb4          
  COLLATE utf8mb4_unicode_ci;    
USE cadena_hoteles_db;

CREATE TABLE usuarios (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  usuario    VARCHAR(50)  NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,                 
  imagen     VARCHAR(255) DEFAULT NULL,         
  rol        ENUM('admin','usuario','moderador') NOT NULL DEFAULT 'usuario',
  creado_en  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categoria (
  id_categoria INT AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(50)  NOT NULL UNIQUE,        
  tipo_iva     DECIMAL(5,2) NOT NULL,              
  descripcion  VARCHAR(255),
  CONSTRAINT chk_categoria_iva CHECK (tipo_iva BETWEEN 0 AND 100)
);

CREATE TABLE tipo_habitacion (
  id_tipo     INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(30) NOT NULL UNIQUE,          
  descripcion VARCHAR(255)
);

CREATE TABLE cliente (
  id_cliente       INT AUTO_INCREMENT PRIMARY KEY,
  tipo_cliente     ENUM('PARTICULAR','AGENCIA') NOT NULL,          
  tipo_documento   ENUM('CC','CE','NIT','PASAPORTE') NOT NULL,    
  numero_documento VARCHAR(20) NOT NULL,  
  nombre           VARCHAR(100) NOT NULL,
  direccion        VARCHAR(150),
  telefono         VARCHAR(20),
  CONSTRAINT uq_cliente_documento UNIQUE (tipo_documento, numero_documento)
);

CREATE TABLE hotel (
  id_hotel          INT AUTO_INCREMENT PRIMARY KEY,
  nombre            VARCHAR(100) NOT NULL,
  direccion         VARCHAR(150) NOT NULL,
  telefono          VARCHAR(20),
  anio_construccion YEAR,
  id_categoria      INT NOT NULL,
  CONSTRAINT fk_hotel_categoria
    FOREIGN KEY (id_categoria) REFERENCES categoria(id_categoria)
    ON UPDATE CASCADE ON DELETE RESTRICT  
);

CREATE TABLE habitacion (
  id_habitacion INT AUTO_INCREMENT PRIMARY KEY,
  id_hotel      INT NOT NULL,
  codigo        VARCHAR(10) NOT NULL,              
  id_tipo       INT NOT NULL,
  CONSTRAINT uq_habitacion_hotel_codigo UNIQUE (id_hotel, codigo),
  CONSTRAINT fk_habitacion_hotel
    FOREIGN KEY (id_hotel) REFERENCES hotel(id_hotel)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_habitacion_tipo
    FOREIGN KEY (id_tipo) REFERENCES tipo_habitacion(id_tipo)
    ON UPDATE CASCADE ON DELETE RESTRICT
);

CREATE TABLE reserva (
  id_reserva     INT AUTO_INCREMENT PRIMARY KEY,
  id_cliente     INT NOT NULL,
  id_usuario     INT NOT NULL,
  nombre_huesped VARCHAR(100),
  fecha_inicio   DATE NOT NULL,
  fecha_fin      DATE NOT NULL,
  CONSTRAINT chk_reserva_fechas CHECK (fecha_fin > fecha_inicio),
  CONSTRAINT fk_reserva_cliente
    FOREIGN KEY (id_cliente) REFERENCES cliente(id_cliente)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_reserva_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id)
    ON UPDATE CASCADE ON DELETE RESTRICT  
);

CREATE TABLE detalle_reserva (
  id_detalle    INT AUTO_INCREMENT PRIMARY KEY,
  id_reserva    INT NOT NULL,
  id_habitacion INT NOT NULL,
  precio        DECIMAL(10,2) NOT NULL,
  CONSTRAINT uq_detalle_reserva_habitacion UNIQUE (id_reserva, id_habitacion),
  CONSTRAINT chk_detalle_precio CHECK (precio >= 0),
  CONSTRAINT fk_detalle_reserva
    FOREIGN KEY (id_reserva) REFERENCES reserva(id_reserva)
    ON UPDATE CASCADE ON DELETE CASCADE,  
  CONSTRAINT fk_detalle_habitacion
    FOREIGN KEY (id_habitacion) REFERENCES habitacion(id_habitacion)
    ON UPDATE CASCADE ON DELETE RESTRICT
);