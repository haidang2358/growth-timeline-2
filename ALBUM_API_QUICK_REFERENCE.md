# Album API - Quick Reference

## Create an Album

```bash
POST /api/albums
Content-Type: application/json

{
  "name": "My Album Name"
}
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "My Album Name",
  "created_at": "2025-12-11T22:50:32.315159",
  "photos": []
}
```

---

## Get Album Details

```bash
GET /api/albums/550e8400-e29b-41d4-a716-446655440000
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "My Album Name",
  "created_at": "2025-12-11T22:50:32.315159",
  "photos": [
    {
      "id": "photo-id-1",
      "filename": "photo-id-1.jpg",
      "original_name": "sunset.jpg",
      "uploaded_at": "2025-12-11T22:51:00.000000"
    }
  ]
}
```

---

## Status Codes

| Code | Meaning |
|------|---------|
| 201 | Album created successfully |
| 200 | Album found and returned |
| 400 | Invalid input |
| 404 | Album not found |
| 500 | Server error |

---

## Implementation Location

- **File:** `app.py`
- **Create Function:** Lines 75-110 (`create_album()`)
- **Get Function:** Lines 113-125 (`get_album()`)
- **Helper Functions:** Lines 46-58

---

## Data Storage

- Album metadata: `albums.json`
- Photo files: `static/uploads/<album_id>/`

---

## Status: ✓ IMPLEMENTATION COMPLETE

All album API endpoints are fully implemented, tested, and documented.
