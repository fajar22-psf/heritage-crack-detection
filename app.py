from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from pymongo import MongoClient
from bson.objectid import ObjectId
import jwt
import datetime
import os
from functools import wraps
import tensorflow as tf
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image
import numpy as np
from io import BytesIO



app = Flask(__name__)
CORS(app)

# CONFIG
# Generate a secret key or load from env var for security
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY')

MONGO_URI = "mongodb://127.0.0.1:27017/heritage"
DB_NAME = "heritage"

# Connect MongoDB
client = MongoClient(MONGO_URI)
db = client[DB_NAME]
users_collection = db['users']

# Load model
model = load_model("crack_model.h5")
class_names = ['No Crack', 'Crack']

# JWT token decorator to protect routes
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        # Extract token from Authorization header
        if 'Authorization' in request.headers:
            bearer = request.headers['Authorization']
            token = bearer.split(" ")[1] if " " in bearer else bearer

        if not token:
            return jsonify({'error': 'Token is missing!'}), 401

        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = users_collection.find_one({'_id': ObjectId(data['user_id'])})
            if not current_user:
                return jsonify({'error': 'User not found'}), 401
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token has expired! Please login again.'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Token is invalid!'}), 401
        except Exception as e:
            return jsonify({'error': f'Authorization error: {str(e)}'}), 401

        return f(current_user, *args, **kwargs)

    return decorated


@app.route("/")
def home():
    return jsonify({"message": "Flask API is running"}), 200


@app.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    if not data or not data.get("email") or not data.get("password"):
        return jsonify({'error': 'Email and password required'}), 400

    if users_collection.find_one({'email': data['email']}):
        return jsonify({'error': 'User already exists'}), 400

    hashed_pw = generate_password_hash(data['password'])
    user_id = users_collection.insert_one({
        'email': data['email'],
        'password': hashed_pw
    }).inserted_id

    return jsonify({'message': 'User registered', 'user_id': str(user_id)}), 201

@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data or not data.get("email") or not data.get("password"):
        return jsonify({'error': 'Email and password required'}), 400

    user = users_collection.find_one({'email': data['email']})
    if not user or not check_password_hash(user['password'], data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401

    token = jwt.encode({
        'user_id': str(user['_id']),
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=12)
    }, app.config['SECRET_KEY'], algorithm="HS256")

    # Return user info and token (exclude password)
    user_data = {
        'user_id': str(user['_id']),
        'email': user['email'],
    }

    return jsonify({'token': token, 'user': user_data}), 200

@app.route('/predict', methods=['POST'])
@token_required
def predict(current_user):
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400

    file = request.files['file']

    try:
        # Convert FileStorage to BytesIO
        img_bytes = BytesIO(file.read())
        
        # Reset the file pointer after reading (important if you re-use file)
        file.seek(0)

        # Load image from BytesIO
        img = image.load_img(img_bytes, target_size=(150, 150))
        img_array = image.img_to_array(img)
        img_array = np.expand_dims(img_array, axis=0) / 255.0

        predictions = model.predict(img_array)
        class_idx = int(predictions[0][0] > 0.5)
        confidence = round(float(predictions[0][0]) * 100 if class_idx == 1 else (1 - float(predictions[0][0])) * 100, 2)

        return jsonify({
            'prediction': class_names[class_idx],
            'confidence': confidence
        }), 200
    except Exception as e:
        return jsonify({'error': f'Prediction failed: {str(e)}'}), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8000, debug=True)
