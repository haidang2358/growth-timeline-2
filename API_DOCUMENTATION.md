# Album API Endpoints Documentation

## Overview

The Photo Gallery Sharing Application provides RESTful API endpoints for managing photo albums. All album-related operations are handled through these endpoints.

## Album API Endpoints

### 1. Create Album
**Endpoint:** `POST /api/albums`

**Description:** Creates a new photo album with a unique ID.

**Request Body:**
```json
{
  "name": "My Vacation Photos"
}
```

**Response (201 Created):**
```json
{
  "id": "59e6b4b8-8a1f-48b6-b019-7a8638ee8b45",
  "name": "My Vacation Photos",
  "created_at": "2025-12-11T22:48:10.116645",
  "photos": []
}
```

**Parameters:**
- `name` (string, optional): Album name. Defaults to "Untitled Album" if not provided or empty.

**Status Codes:**
- `201 Created`: Album successfully created
- `400 Bad Request`: Invalid input
- `500 Internal Server Error`: Server error

**Features:**
- Generates unique album ID using UUID
- Creates album directory for photo storage
- Stores album metadata in `albums.json`

---

### 2. Get Album Details
**Endpoint:** `GET /api/albums/<album_id>`

**Description:** Retrieves album details including metadata and list of photos.

**Parameters:**
- `album_id` (string, path parameter): The unique identifier of the album

**Response (200 OK):**
```json
{
  "id": "59e6b4b8-8a1f-48b6-b019-7a8638ee8b45",
  "name": "My Vacation Photos",
  "created_at": "2025-12-11T22:48:10.116645",
  "photos": [
    {
      "id": "65b42253-5801-4818-8bb5-252ee33fe5dc",
      "filename": "65b42253-5801-4818-8bb5-252ee33fe5dc.png",
      "original_name": "beach-photo.png",
      "uploaded_at": "2025-12-11T22:48:31.869771"
    }
  ]
}
```

**Status Codes:**
- `200 OK`: Album found and returned
- `404 Not Found`: Album does not exist
- `500 Internal Server Error`: Server error

**Features:**
- Retrieves complete album metadata
- Returns list of all photos in the album
- Includes photo IDs, filenames, and upload timestamps

---

## Implementation Details

### Album Structure

Each album contains the following fields:

| Field | Type | Description |
|-------|------|-------------|
| `id` | string (UUID) | Unique identifier for the album |
| `name` | string | Album name/title |
| `created_at` | string (ISO 8601) | Album creation timestamp |
| `photos` | array | List of photo objects in the album |

### Data Persistence

- Album metadata is stored in `albums.json` file in the project root
- Photo files are stored in `static/uploads/<album_id>/` directories
- All data is persisted to disk automatically

### Error Handling

The API includes comprehensive error handling:

1. **Invalid album ID**: Returns 404 Not Found
2. **Validation errors**: Returns 400 Bad Request with error message
3. **Server errors**: Returns 500 Internal Server Error with error description

### Security Features

- Album IDs use UUID4 for uniqueness and unpredictability
- Album names are trimmed of whitespace
- File paths are validated to prevent directory traversal
- Photo uploads are validated for file type and size

---

## Related Endpoints

The album API works in conjunction with other endpoints:

- **POST /api/albums/<album_id>/photos** - Upload photos to an album
- **GET /api/photos/<photo_id>** - Retrieve a specific photo
- **DELETE /api/photos/<photo_id>** - Delete a photo
- **GET /album/<album_id>** - View album as shareable link
- **GET /** - Serve main application page

---

## Example Usage

### Creating an Album
```bash
curl -X POST http://localhost:5000/api/albums \
  -H "Content-Type: application/json" \
  -d '{"name": "My Photos"}'
```

### Retrieving Album Details
```bash
curl http://localhost:5000/api/albums/59e6b4b8-8a1f-48b6-b019-7a8638ee8b45
```

---

## Testing

The album API endpoints have been thoroughly tested and verified to:
- Create albums with unique IDs
- Persist album data to disk
- Retrieve album details correctly
- Handle edge cases and errors appropriately
- Support photo operations on created albums

All tests pass successfully.
