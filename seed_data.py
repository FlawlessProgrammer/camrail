from models import User, Station, Train, Route
from werkzeug.security import generate_password_hash
from datetime import time
from app import db

def create_sample_data():
    # Check if data already exists
    if User.query.first():
        return
    
    # Create admin user
    admin = User(
        full_name='Admin User',
        email='admin@camrail.cm',
        phone='+237123456789',
        password_hash=generate_password_hash('admin123'),
        is_admin=True
    )
    db.session.add(admin)
    
    # Create sample user
    user = User(
        full_name='John Doe',
        email='user@example.com',
        phone='+237987654321',
        password_hash=generate_password_hash('user123'),
        is_admin=False
    )
    db.session.add(user)
    
    # Create stations
    stations = [
        Station(name='Yaoundé Central', city='Yaoundé', code='YAO'),
        Station(name='Douala Central', city='Douala', code='DLA'),
        Station(name='Ngaoundéré', city='Ngaoundéré', code='NGA'),
        Station(name='Bafoussam', city='Bafoussam', code='BAF'),
        Station(name='Kumba', city='Kumba', code='KUM')
    ]
    
    for station in stations:
        db.session.add(station)
    
    # Create trains
    trains = [
        Train(name='Intercity Express', train_number='IC001', capacity=200, class_type='economy'),
        Train(name='Business Class', train_number='BC001', capacity=120, class_type='business'),
        Train(name='First Class Premium', train_number='FC001', capacity=80, class_type='first_class')
    ]
    
    for train in trains:
        db.session.add(train)
    
    db.session.commit()
    
    # Create routes
    routes = [
        Route(train_id=1, origin_station_id=1, destination_station_id=2, 
              departure_time=time(8, 0), arrival_time=time(12, 0), price=15000),
        Route(train_id=2, origin_station_id=2, destination_station_id=3, 
              departure_time=time(14, 0), arrival_time=time(20, 0), price=25000),
        Route(train_id=3, origin_station_id=1, destination_station_id=3, 
              departure_time=time(9, 0), arrival_time=time(18, 0), price=35000)
    ]
    
    for route in routes:
        db.session.add(route)
    
    db.session.commit()
    print("Sample data created successfully!")