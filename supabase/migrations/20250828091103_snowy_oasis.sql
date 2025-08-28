-- CamRail Smart Ticketing System Database Schema
-- MySQL Database Schema

-- Create database
CREATE DATABASE IF NOT EXISTS camrail_db;
USE camrail_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Stations table
CREATE TABLE IF NOT EXISTS stations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    city VARCHAR(50) NOT NULL,
    code VARCHAR(10) UNIQUE NOT NULL,
    latitude DECIMAL(10, 8) NULL,
    longitude DECIMAL(11, 8) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Trains table
CREATE TABLE IF NOT EXISTS trains (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    train_number VARCHAR(20) UNIQUE NOT NULL,
    capacity INT NOT NULL,
    class_type ENUM('economy', 'business', 'first_class') NOT NULL,
    amenities TEXT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Routes table
CREATE TABLE IF NOT EXISTS routes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    train_id INT NOT NULL,
    origin_station_id INT NOT NULL,
    destination_station_id INT NOT NULL,
    departure_time TIME NOT NULL,
    arrival_time TIME NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    distance_km DECIMAL(8, 2) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (train_id) REFERENCES trains(id) ON DELETE CASCADE,
    FOREIGN KEY (origin_station_id) REFERENCES stations(id) ON DELETE CASCADE,
    FOREIGN KEY (destination_station_id) REFERENCES stations(id) ON DELETE CASCADE
);

-- Tickets table
CREATE TABLE IF NOT EXISTS tickets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    train_id INT NOT NULL,
    route_id INT NOT NULL,
    passenger_name VARCHAR(100) NOT NULL,
    passenger_phone VARCHAR(20) NOT NULL,
    seat_number VARCHAR(10) NOT NULL,
    travel_date DATE NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    status ENUM('confirmed', 'cancelled', 'completed') DEFAULT 'confirmed',
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    qr_code VARCHAR(255) NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (train_id) REFERENCES trains(id) ON DELETE CASCADE,
    FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    ticket_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('card', 'mobile_money', 'cash') NOT NULL,
    transaction_id VARCHAR(100) NULL,
    status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
);

-- Seat assignments table (for better seat management)
CREATE TABLE IF NOT EXISTS seat_assignments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    train_id INT NOT NULL,
    seat_number VARCHAR(10) NOT NULL,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (train_id) REFERENCES trains(id) ON DELETE CASCADE,
    UNIQUE KEY unique_train_seat (train_id, seat_number)
);

-- Train schedules table (for daily operations)
CREATE TABLE IF NOT EXISTS train_schedules (
    id INT PRIMARY KEY AUTO_INCREMENT,
    route_id INT NOT NULL,
    schedule_date DATE NOT NULL,
    departure_time TIME NOT NULL,
    arrival_time TIME NOT NULL,
    status ENUM('scheduled', 'delayed', 'cancelled', 'completed') DEFAULT 'scheduled',
    delay_minutes INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE,
    UNIQUE KEY unique_route_date (route_id, schedule_date)
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('info', 'success', 'warning', 'error') DEFAULT 'info',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- System logs table
CREATE TABLE IF NOT EXISTS system_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    level ENUM('DEBUG', 'INFO', 'WARNING', 'ERROR', 'CRITICAL') NOT NULL,
    message TEXT NOT NULL,
    module VARCHAR(50) NULL,
    user_id INT NULL,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_tickets_user_id ON tickets(user_id);
CREATE INDEX idx_tickets_travel_date ON tickets(travel_date);
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_routes_origin_dest ON routes(origin_station_id, destination_station_id);
CREATE INDEX idx_routes_active ON routes(is_active);
CREATE INDEX idx_trains_active ON trains(is_active);
CREATE INDEX idx_schedules_date ON train_schedules(schedule_date);
CREATE INDEX idx_schedules_status ON train_schedules(status);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);

-- Insert sample data
-- Users
INSERT INTO users (full_name, email, phone, password_hash, is_admin) VALUES 
('Admin User', 'admin@camrail.cm', '+237123456789', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewmPq2qMb.xL7qG2', TRUE),
('John Doe', 'user@example.com', '+237987654321', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewmPq2qMb.xL7qG2', FALSE);

-- Stations
INSERT INTO stations (name, city, code, latitude, longitude) VALUES 
('Yaoundé Central', 'Yaoundé', 'YAO', 3.8480, 11.5021),
('Douala Central', 'Douala', 'DLA', 4.0511, 9.7679),
('Ngaoundéré', 'Ngaoundéré', 'NGA', 7.3167, 13.5833),
('Bafoussam', 'Bafoussam', 'BAF', 5.4781, 10.4167),
('Kumba', 'Kumba', 'KUM', 4.6364, 9.4469);

-- Trains
INSERT INTO trains (name, train_number, capacity, class_type, amenities, is_active) VALUES 
('Intercity Express', 'IC001', 200, 'economy', 'Air conditioning, WiFi, Food service', TRUE),
('Business Class', 'BC001', 120, 'business', 'Air conditioning, WiFi, Premium food service, Comfortable seating', TRUE),
('First Class Premium', 'FC001', 80, 'first_class', 'Luxury seating, Personal entertainment, Premium dining, Lounge access', TRUE);

-- Routes
INSERT INTO routes (train_id, origin_station_id, destination_station_id, departure_time, arrival_time, price, distance_km, is_active) VALUES 
(1, 1, 2, '08:00:00', '12:00:00', 15000.00, 272, TRUE),
(2, 2, 3, '14:00:00', '20:00:00', 25000.00, 438, TRUE),
(3, 1, 3, '09:00:00', '18:00:00', 35000.00, 622, TRUE),
(1, 2, 1, '15:00:00', '19:00:00', 15000.00, 272, TRUE),
(2, 3, 2, '07:00:00', '13:00:00', 25000.00, 438, TRUE);

-- Generate seat assignments for all trains
INSERT INTO seat_assignments (train_id, seat_number)
SELECT t.id, CONCAT(
    CHAR(65 + FLOOR((s.seat_num - 1) / 4)),
    ((s.seat_num - 1) % 4) + 1
)
FROM trains t
CROSS JOIN (
    SELECT (@row_number:=@row_number + 1) AS seat_num
    FROM information_schema.tables t1, information_schema.tables t2, (SELECT @row_number:=0) r
    LIMIT 200
) s
WHERE s.seat_num <= t.capacity;

-- Create views for common queries
CREATE VIEW ticket_details AS
SELECT 
    t.id,
    t.passenger_name,
    t.passenger_phone,
    t.seat_number,
    t.travel_date,
    t.price,
    t.status,
    t.booking_date,
    u.full_name as user_name,
    u.email as user_email,
    tr.name as train_name,
    tr.train_number,
    tr.class_type,
    os.name as origin_station,
    os.city as origin_city,
    ds.name as destination_station,
    ds.city as destination_city,
    r.departure_time,
    r.arrival_time,
    p.status as payment_status
FROM tickets t
JOIN users u ON t.user_id = u.id
JOIN trains tr ON t.train_id = tr.id
JOIN routes r ON t.route_id = r.id
JOIN stations os ON r.origin_station_id = os.id
JOIN stations ds ON r.destination_station_id = ds.id
LEFT JOIN payments p ON p.ticket_id = t.id;

-- Create view for route information
CREATE VIEW route_details AS
SELECT 
    r.id,
    r.departure_time,
    r.arrival_time,
    r.price,
    r.distance_km,
    r.is_active,
    t.name as train_name,
    t.train_number,
    t.capacity,
    t.class_type,
    os.name as origin_station,
    os.city as origin_city,
    os.code as origin_code,
    ds.name as destination_station,
    ds.city as destination_city,
    ds.code as destination_code
FROM routes r
JOIN trains t ON r.train_id = t.id
JOIN stations os ON r.origin_station_id = os.id
JOIN stations ds ON r.destination_station_id = ds.id;

-- Stored procedures for common operations
DELIMITER //

-- Procedure to book a ticket
CREATE PROCEDURE BookTicket(
    IN p_user_id INT,
    IN p_train_id INT,
    IN p_route_id INT,
    IN p_passenger_name VARCHAR(100),
    IN p_passenger_phone VARCHAR(20),
    IN p_seat_number VARCHAR(10),
    IN p_travel_date DATE,
    IN p_price DECIMAL(10,2)
)
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Check if seat is available
    IF EXISTS (
        SELECT 1 FROM tickets 
        WHERE train_id = p_train_id 
        AND seat_number = p_seat_number 
        AND travel_date = p_travel_date 
        AND status != 'cancelled'
    ) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Seat is already booked';
    END IF;
    
    -- Insert ticket
    INSERT INTO tickets (user_id, train_id, route_id, passenger_name, passenger_phone, seat_number, travel_date, price)
    VALUES (p_user_id, p_train_id, p_route_id, p_passenger_name, p_passenger_phone, p_seat_number, p_travel_date, p_price);
    
    -- Update seat availability
    UPDATE seat_assignments 
    SET is_available = FALSE 
    WHERE train_id = p_train_id AND seat_number = p_seat_number;
    
    COMMIT;
END //

-- Procedure to cancel a ticket
CREATE PROCEDURE CancelTicket(
    IN p_ticket_id INT,
    IN p_user_id INT
)
BEGIN
    DECLARE v_train_id INT;
    DECLARE v_seat_number VARCHAR(10);
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    
    START TRANSACTION;
    
    -- Get ticket details
    SELECT train_id, seat_number INTO v_train_id, v_seat_number
    FROM tickets 
    WHERE id = p_ticket_id AND user_id = p_user_id AND status = 'confirmed';
    
    IF v_train_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Ticket not found or cannot be cancelled';
    END IF;
    
    -- Update ticket status
    UPDATE tickets SET status = 'cancelled' WHERE id = p_ticket_id;
    
    -- Free up the seat
    UPDATE seat_assignments 
    SET is_available = TRUE 
    WHERE train_id = v_train_id AND seat_number = v_seat_number;
    
    COMMIT;
END //

DELIMITER ;

-- Triggers for audit trail
DELIMITER //

CREATE TRIGGER ticket_status_log AFTER UPDATE ON tickets
FOR EACH ROW
BEGIN
    IF OLD.status != NEW.status THEN
        INSERT INTO system_logs (level, message, module, user_id)
        VALUES ('INFO', 
                CONCAT('Ticket ', NEW.id, ' status changed from ', OLD.status, ' to ', NEW.status),
                'TICKETS', 
                NEW.user_id);
    END IF;
END //

CREATE TRIGGER user_registration_log AFTER INSERT ON users
FOR EACH ROW
BEGIN
    INSERT INTO system_logs (level, message, module, user_id)
    VALUES ('INFO', 
            CONCAT('New user registered: ', NEW.email),
            'USERS', 
            NEW.id);
END //

DELIMITER ;

-- Create admin user with proper permissions
GRANT ALL PRIVILEGES ON camrail_db.* TO 'camrail_admin'@'localhost' IDENTIFIED BY 'camrail_admin_2025!';

-- Create application user with limited permissions
GRANT SELECT, INSERT, UPDATE ON camrail_db.* TO 'camrail_app'@'localhost' IDENTIFIED BY 'camrail_app_2025!';

FLUSH PRIVILEGES;