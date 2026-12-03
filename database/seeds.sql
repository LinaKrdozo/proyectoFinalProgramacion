USE cadena_hoteles_db;

-- Usuarios de prueba (contraseñas hasheadas con bcrypt, 10 rounds):
--   admin / admin123
--   lina  / usuario123
INSERT INTO usuarios (usuario, password, rol) VALUES
('admin', '$2b$10$2VMuLO3HgpP2EWu7hjYqDemVnysmoM2cqSvCJUoS2gfmUnB.XWDcG', 'admin'),
('lina',  '$2b$10$I9.nxi3pcVOU8yGd3/c9fu9C/3zdPAbKz6zjBJuDNA8ILEm0JrVLi', 'usuario');

INSERT INTO categoria (nombre, tipo_iva, descripcion) VALUES
('1 estrella',   19.00, 'Servicios básicos'),
('2 estrellas',  19.00, 'Servicios básicos con baño privado'),
('3 estrellas',  19.00, 'Confort medio, restaurante y wifi'),
('4 estrellas',  19.00, 'Alto confort, piscina y gimnasio'),
('5 estrellas',  19.00, 'Lujo, spa y servicio a la habitación 24 h');

INSERT INTO tipo_habitacion (nombre, descripcion) VALUES
('Individual', 'Una cama sencilla'),
('Doble',      'Dos camas o una cama doble'),
('Familiar',   'Hasta 4 personas'),
('Suite',      'Habitación amplia con sala');

INSERT INTO hotel (nombre, direccion, telefono, anio_construccion, id_categoria) VALUES
('Hotel Cafetal Pereira',  'Cra 7 # 19-20, Pereira',         '6063331001', 1998, 3),
('Hotel Mirador del Otún', 'Av. Circunvalar # 5-30, Pereira', '6063331002', 2010, 4),
('Hotel Termales Plaza',   'Cl 12 # 4-15, Santa Rosa',        '6063331003', 2015, 5);

INSERT INTO habitacion (id_hotel, codigo, id_tipo) VALUES
(1, '101', 1), (1, '102', 2), (1, '201', 2), (1, '202', 3),
(2, '101', 2), (2, '102', 2), (2, '301', 3), (2, '401', 4),
(3, '101', 1), (3, '201', 2), (3, '501', 4), (3, '502', 4);

INSERT INTO cliente (tipo_cliente, tipo_documento, numero_documento, nombre, direccion, telefono) VALUES
('PARTICULAR', 'CC',        '1088345678',  'Ana Gómez',          'Cl 20 # 8-10, Pereira',            '3101112233'),
('PARTICULAR', 'CC',        '42123456',    'Carlos Ramírez',     'Cra 15 # 30-12, Dosquebradas',     '3114445566'),
('AGENCIA',    'NIT',       '900123456-7', 'Viajes Éxito',       'Av. 30 de Agosto # 40-5, Pereira', '6063440011'),
('AGENCIA',    'NIT',       '901987654-3', 'Eje Cafetero Tours', 'Cl 14 # 6-22, Armenia',            '6067440022'),
('PARTICULAR', 'PASAPORTE', 'AB0123456',   'Marta Ríos',         'Cra 9 # 12-40, Manizales',         '3127778899');

-- Reservas de particulares: nombre_huesped NULL (el huésped es el cliente)
INSERT INTO reserva (id_cliente, id_usuario, nombre_huesped, fecha_inicio, fecha_fin) VALUES
(1, 1, NULL,           '2026-12-20', '2026-12-23'),
(3, 2, 'Pedro Ruiz',   '2026-12-22', '2026-12-27'),
(3, 2, 'Laura Díaz',   '2027-01-05', '2027-01-08'),
(4, 1, 'Familia Soto', '2026-12-28', '2027-01-02'),
(1, 2, 'Rosa Gómez',   '2027-01-10', '2027-01-12');

-- Detalles: la reserva 4 incluye dos habitaciones
INSERT INTO detalle_reserva (id_reserva, id_habitacion, precio) VALUES
(1, 2,  360000.00),
(2, 8, 1500000.00),
(3, 11, 1200000.00),
(4, 7,  900000.00),
(4, 6,  700000.00),
(5, 1,  180000.00);