# Photo Gallery Sharing Application

A beautiful, modern web application for creating photo albums and sharing them with others via unique shareable links. Built with Flask and vanilla JavaScript.

## Features

✨ **Album Management**
- Create multiple photo albums with custom names
- View all your albums in one place
- Beautiful, responsive design

📸 **Photo Upload & Management**
- Drag-and-drop photo uploading
- Multi-file upload support
- Automatic image validation
- File size limits (10MB max per file)
- Download individual photos

🔗 **Share & Collaborate**
- Generate unique shareable links for each album
- Share album links with friends and family
- No authentication needed to view shared albums
- One-click copy to clipboard

🎨 **Modern UI/UX**
- Responsive design works on desktop, tablet, and mobile
- Smooth animations and transitions
- Intuitive navigation
- Real-time feedback with toast notifications

## Technology Stack

- **Backend**: Python Flask 2.3.2
- **Frontend**: Vanilla HTML5, CSS3, JavaScript
- **Image Processing**: Pillow
- **Server**: Flask development server

## Project Structure

```
app1/
├── app.py                      # Flask backend server
├── requirements.txt            # Python dependencies
├── README.md                   # This file
├── albums.json                 # Album metadata storage
├── static/
│   ├── css/
│   │   └── style.css          # Main stylesheet
│   ├── js/
│   │   └── app.js             # Frontend JavaScript
│   └── uploads/               # Photo storage directory
│       └── .gitkeep
└── templates/
    └── index.html             # Main HTML page
```

## Setup & Installation

### Prerequisites

- Python 3.7 or higher
- pip (Python package manager)

### Installation Steps

1. **Clone or download the repository**
   ```bash
   cd app1
   ```

2. **Create a virtual environment (recommended)**
   ```bash
   # Windows
   python -m venv venv
   venv\Scripts\activate

   # macOS/Linux
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the application**
   ```bash
   python app.py
   ```

5. **Open in browser**
   Navigate to `http://localhost:5000` in your web browser

## Usage

### Creating an Album

1. Enter a name for your album in the "Create New Album" section
2. Click "Create Album"
3. You'll be taken to the album page automatically

### Uploading Photos

1. Open an album
2. Use one of these methods to upload photos:
   - Click "Select Photos" button and choose files
   - Drag and drop photos directly onto the upload area
3. You can upload multiple photos at once
4. Photos are validated as images and limited to 10MB each

### Sharing an Album

1. Open the album you want to share
2. Click the "🔗 Share" button
3. The shareable link is copied to your clipboard
4. Share the link with anyone to let them view your photos
5. Shared users can view and download photos without creating an account

### Viewing Your Albums

1. Click "My Albums" in the navigation
2. All your albums are displayed here
3. Click any album to open it

### Managing Photos

- **Download**: Hover over a photo and click the download button
- **Delete**: Hover over a photo and click the delete button (confirmation required)

## API Endpoints

### Album Management

- `POST /api/albums` - Create new album
  - Request: `{ "name": "Album Name" }`
  - Returns: Album object with ID

- `GET /api/albums/<album_id>` - Get album details and photos
  - Returns: Album object with photo list

### Photo Operations

- `POST /api/albums/<album_id>/photos` - Upload photo to album
  - Request: Multipart form data with file
  - Returns: Photo object

- `GET /api/photos/<photo_id>` - Serve photo file
  - Returns: Image file

- `DELETE /api/photos/<photo_id>` - Delete photo
  - Returns: Success message

### Web Pages

- `GET /` - Main app page
- `GET /album/<album_id>` - Shared album view

## Security Features

- ✅ File type validation (images only)
- ✅ File size limits (10MB max)
- ✅ Secure filename handling
- ✅ Image validation using PIL
- ✅ CORS enabled for API access
- ✅ SQL injection prevention (JSON file storage)

## Configuration

Edit these settings in `app.py`:

```python
UPLOAD_FOLDER = os.path.join('static', 'uploads')  # Where photos are stored
ALBUMS_FILE = 'albums.json'                         # Album metadata file
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}  # Allowed image types
MAX_FILE_SIZE = 10 * 1024 * 1024                   # 10MB file size limit
```

## Performance Notes

- Album data is stored in a local JSON file (`albums.json`)
- Photos are stored in the file system under `static/uploads/`
- Front-end uses browser localStorage to cache album lists for faster access
- No database required for easy deployment

## Browser Support

- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Troubleshooting

### Port Already in Use

If port 5000 is already in use, modify `app.py`:
```python
app.run(debug=True, host='localhost', port=5001)  # Change port number
```

### Photos Not Displaying

1. Check that the `static/uploads/` directory exists
2. Verify file permissions allow reading from the uploads directory
3. Check browser console for error messages

### Upload Fails

1. Ensure file is a valid image format
2. Check file size is under 10MB
3. Verify `static/uploads/` directory is writable

### Albums Not Saving

1. Check that `albums.json` is created and writable
2. Verify the current working directory is the app root
3. Check file system permissions

## Future Enhancements

- 📝 Add album descriptions and metadata
- 🎯 User authentication and accounts
- 🗂️ Album organization and folders
- 📅 Photo dates and timeline view
- 🎨 Photo editing tools
- 🏷️ Photo tagging and search
- 💬 Comments and feedback on shared albums
- 📊 Analytics and view statistics
- 🔐 Password-protected albums
- ☁️ Cloud storage integration

## License

MIT License - Feel free to use this project for personal or commercial purposes.

## Support

For issues, questions, or feature requests, please check the code comments or modify as needed for your use case.

---

Built with ❤️ for photo sharing enthusiasts
