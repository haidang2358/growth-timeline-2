from flask import Flask, request, jsonify, send_from_directory, render_template, send_file
from werkzeug.utils import secure_filename
import os
import json
import uuid
from datetime import datetime
from pathlib import Path
from PIL import Image
import io

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
app.config['UPLOAD_FOLDER'] = 'static/uploads'

# Allowed file extensions
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp'}

# Albums metadata file
ALBUMS_FILE = 'albums.json'

def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def load_albums():
    """Load albums metadata from JSON file"""
    if os.path.exists(ALBUMS_FILE):
        with open(ALBUMS_FILE, 'r') as f:
            return json.load(f)
    return {}

def save_albums(albums):
    """Save albums metadata to JSON file"""
    with open(ALBUMS_FILE, 'w') as f:
        json.dump(albums, f, indent=2)

def init_albums():
    """Initialize albums.json if it doesn't exist"""
    if not os.path.exists(ALBUMS_FILE):
        save_albums({})

@app.route('/')
def index():
    """Serve main HTML page"""
    return render_template('index.html')

@app.route('/album/<album_id>')
def view_album(album_id):
    """Serve album view page (shareable link)"""
    albums = load_albums()
    if album_id not in albums:
        return "Album not found", 404
    return render_template('index.html', album_id=album_id)

@app.route('/api/albums', methods=['POST'])
def create_album():
    """Create a new album"""
    init_albums()
    albums = load_albums()
    
    album_id = str(uuid.uuid4())
    album_name = request.json.get('name', 'Untitled Album') if request.json else 'Untitled Album'
    
    albums[album_id] = {
        'id': album_id,
        'name': album_name,
        'created_at': datetime.now().isoformat(),
        'photos': []
    }
    
    # Create album directory
    album_dir = os.path.join(app.config['UPLOAD_FOLDER'], album_id)
    os.makedirs(album_dir, exist_ok=True)
    
    save_albums(albums)
    
    return jsonify(albums[album_id]), 201

@app.route('/api/albums/<album_id>', methods=['GET'])
def get_album(album_id):
    """Get album details and photo list"""
    albums = load_albums()
    if album_id not in albums:
        return jsonify({'error': 'Album not found'}), 404
    
    return jsonify(albums[album_id])

def validate_image_file(file_stream, filename):
    """Validate that the file is a valid image"""
    try:
        file_stream.seek(0)
        img = Image.open(file_stream)
        img.verify()
        file_stream.seek(0)
        return True
    except Exception as e:
        return False

@app.route('/api/albums/<album_id>/photos', methods=['POST'])
def upload_photo(album_id):
    """Upload photo to album with validation
    
    Validates:
    - Album exists
    - File is provided and not empty
    - File extension is allowed (png, jpg, jpeg, gif, webp, bmp)
    - File is a valid image
    - File size does not exceed limit (16MB)
    """
    albums = load_albums()
    if album_id not in albums:
        return jsonify({'error': 'Album not found'}), 404
    
    # Validate file presence
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    # Validate file extension
    if not allowed_file(file.filename):
        return jsonify({
            'error': 'File type not allowed',
            'allowed_types': list(ALLOWED_EXTENSIONS)
        }), 400
    
    # Validate file size (check before processing)
    file.seek(0, os.SEEK_END)
    file_size = file.tell()
    file.seek(0)
    
    max_size = app.config['MAX_CONTENT_LENGTH']
    if file_size > max_size:
        return jsonify({
            'error': f'File size exceeds maximum limit of {max_size // (1024*1024)}MB'
        }), 413
    
    # Validate that file is a valid image
    if not validate_image_file(file, file.filename):
        return jsonify({'error': 'File is not a valid image'}), 400
    
    # Generate unique photo ID
    photo_id = str(uuid.uuid4())
    file_ext = file.filename.rsplit('.', 1)[1].lower()
    filename = f"{photo_id}.{file_ext}"
    
    # Save file
    album_dir = os.path.join(app.config['UPLOAD_FOLDER'], album_id)
    os.makedirs(album_dir, exist_ok=True)
    file_path = os.path.join(album_dir, filename)
    
    try:
        file.save(file_path)
    except Exception as e:
        return jsonify({'error': f'Failed to save file: {str(e)}'}), 500
    
    # Update album metadata
    photo_info = {
        'id': photo_id,
        'filename': filename,
        'original_name': secure_filename(file.filename),
        'uploaded_at': datetime.now().isoformat(),
        'size': file_size
    }
    
    albums[album_id]['photos'].append(photo_info)
    save_albums(albums)
    
    return jsonify(photo_info), 201

@app.route('/api/photos/<photo_id>', methods=['GET'])
def get_photo(photo_id):
    """Serve photo file"""
    albums = load_albums()
    
    # Find photo in albums
    for album_id, album in albums.items():
        for photo in album['photos']:
            if photo['id'] == photo_id:
                album_dir = os.path.join(app.config['UPLOAD_FOLDER'], album_id)
                return send_from_directory(album_dir, photo['filename'])
    
    return jsonify({'error': 'Photo not found'}), 404

@app.route('/api/photos/<photo_id>', methods=['DELETE'])
def delete_photo(photo_id):
    """Delete photo"""
    albums = load_albums()
    
    # Find and remove photo
    for album_id, album in albums.items():
        for i, photo in enumerate(album['photos']):
            if photo['id'] == photo_id:
                # Delete file
                album_dir = os.path.join(app.config['UPLOAD_FOLDER'], album_id)
                file_path = os.path.join(album_dir, photo['filename'])
                if os.path.exists(file_path):
                    os.remove(file_path)
                
                # Remove from metadata
                album['photos'].pop(i)
                save_albums(albums)
                
                return jsonify({'message': 'Photo deleted'}), 200
    
    return jsonify({'error': 'Photo not found'}), 404

@app.route('/api/albums', methods=['GET'])
def list_albums():
    """List all albums"""
    albums = load_albums()
    return jsonify(list(albums.values()))

if __name__ == '__main__':
    init_albums()
    # Ensure uploads directory exists
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
    app.run(debug=True, host='0.0.0.0', port=5000)

