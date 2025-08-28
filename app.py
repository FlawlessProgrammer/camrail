from flask import Flask, render_template, request, jsonify, session, send_file, flash, redirect, url_for
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, login_user, logout_user, login_required, current_user
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import json
import os
from config import Config

app = Flask(__name__)
app.config.from_object(Config)

# Initialize extensions
db = SQLAlchemy(app)
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'

# Import models
from models import User, Train, Route, Station, Ticket, Payment

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# Routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/login')
def login():
    return render_template('auth/login.html')

@app.route('/register')
def register():
    return render_template('auth/register.html')

@app.route('/dashboard')
@login_required
def dashboard():
    if current_user.is_admin:
        return render_template('admin/dashboard.html')
    return render_template('user/dashboard.html')

@app.route('/search')
def search():
    return render_template('booking/search.html')

@app.route('/booking')
def booking():
    return render_template('booking/booking.html')

# API Routes
@app.route('/api/auth/register', methods=['POST'])
def api_register():
    try:
        data = request.get_json()
        
        # Check if user already exists
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'success': False, 'message': 'Email already registered'})
        
        # Create new user
        user = User(
            full_name=data['fullName'],
            email=data['email'],
            phone=data['phone'],
            password_hash=generate_password_hash(data['password'])
        )
        
        db.session.add(user)
        db.session.commit()
        
        return jsonify({'success': True, 'message': 'Registration successful'})
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@app.route('/api/auth/login', methods=['POST'])
def api_login():
    try:
        data = request.get_json()
        user = User.query.filter_by(email=data['email']).first()
        
        if user and check_password_hash(user.password_hash, data['password']):
            login_user(user)
            return jsonify({
                'success': True, 
                'message': 'Login successful',
                'redirect': '/dashboard',
                'user': {
                    'id': user.id,
                    'name': user.full_name,
                    'email': user.email,
                    'is_admin': user.is_admin
                }
            })
        
        return jsonify({'success': False, 'message': 'Invalid credentials'})
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@app.route('/api/auth/logout', methods=['POST'])
@login_required
def api_logout():
    logout_user()
    return jsonify({'success': True, 'message': 'Logged out successfully'})

@app.route('/api/search/trains', methods=['GET'])
def api_search_trains():
    try:
        origin = request.args.get('origin')
        destination = request.args.get('destination')
        date = request.args.get('date')
        
        # Query trains based on route
        routes = Route.query.filter_by(
            origin_station_id=origin,
            destination_station_id=destination
        ).all()
        
        trains_data = []
        for route in routes:
            train = route.train
            trains_data.append({
                'id': train.id,
                'name': train.name,
                'departure_time': route.departure_time.strftime('%H:%M'),
                'arrival_time': route.arrival_time.strftime('%H:%M'),
                'price': float(route.price),
                'available_seats': train.capacity - len(train.tickets),
                'class_type': train.class_type
            })
        
        return jsonify({'success': True, 'trains': trains_data})
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@app.route('/api/stations', methods=['GET'])
def api_get_stations():
    try:
        stations = Station.query.all()
        stations_data = [{'id': s.id, 'name': s.name, 'city': s.city} for s in stations]
        return jsonify({'success': True, 'stations': stations_data})
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@app.route('/api/book/ticket', methods=['POST'])
@login_required
def api_book_ticket():
    try:
        data = request.get_json()
        
        # Create ticket
        ticket = Ticket(
            user_id=current_user.id,
            train_id=data['trainId'],
            route_id=data['routeId'],
            passenger_name=data['passengerName'],
            passenger_phone=data['passengerPhone'],
            seat_number=data['seatNumber'],
            travel_date=datetime.strptime(data['travelDate'], '%Y-%m-%d'),
            price=data['price'],
            status='confirmed'
        )
        
        db.session.add(ticket)
        db.session.commit()
        
        return jsonify({
            'success': True, 
            'message': 'Ticket booked successfully',
            'ticket_id': ticket.id
        })
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

@app.route('/api/user/tickets', methods=['GET'])
@login_required
def api_get_user_tickets():
    try:
        tickets = Ticket.query.filter_by(user_id=current_user.id).all()
        tickets_data = []
        
        for ticket in tickets:
            tickets_data.append({
                'id': ticket.id,
                'train_name': ticket.train.name,
                'passenger_name': ticket.passenger_name,
                'travel_date': ticket.travel_date.strftime('%Y-%m-%d'),
                'departure_time': ticket.route.departure_time.strftime('%H:%M'),
                'origin': ticket.route.origin_station.name,
                'destination': ticket.route.destination_station.name,
                'seat_number': ticket.seat_number,
                'price': float(ticket.price),
                'status': ticket.status,
                'booking_date': ticket.booking_date.strftime('%Y-%m-%d %H:%M')
            })
        
        return jsonify({'success': True, 'tickets': tickets_data})
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

# Admin API Routes
@app.route('/api/admin/stats', methods=['GET'])
@login_required
def api_admin_stats():
    try:
        if not current_user.is_admin:
            return jsonify({'success': False, 'message': 'Unauthorized'})
        
        total_users = User.query.count()
        total_tickets = Ticket.query.count()
        total_revenue = db.session.query(db.func.sum(Ticket.price)).scalar() or 0
        active_trains = Train.query.filter_by(is_active=True).count()
        
        return jsonify({
            'success': True,
            'stats': {
                'total_users': total_users,
                'total_tickets': total_tickets,
                'total_revenue': float(total_revenue),
                'active_trains': active_trains
            }
        })
    
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)})

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        # Create sample data
        from seed_data import create_sample_data
        create_sample_data()
    
    app.run(debug=True)