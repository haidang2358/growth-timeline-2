// ==================== State Management ====================

const state = {
    currentAlbumId: null,
    albums: {},
    isLoadingPhotos: false
};

// ==================== API Functions ====================

async function createAlbum(name) {
    try {
        const response = await fetch('/api/albums', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to create album');
        }

        return await response.json();
    } catch (error) {
        console.error('Error creating album:', error);
        throw error;
    }
}

async function getAlbum(albumId) {
    try {
        const response = await fetch(`/api/albums/${albumId}`);

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to get album');
        }

        return await response.json();
    } catch (error) {
        console.error('Error getting album:', error);
        throw error;
    }
}

async function uploadPhoto(albumId, file) {
    try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(`/api/albums/${albumId}/photos`, {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to upload photo');
        }

        return await response.json();
    } catch (error) {
        console.error('Error uploading photo:', error);
        throw error;
    }
}

async function deletePhoto(photoId) {
    try {
        const response = await fetch(`/api/photos/${photoId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to delete photo');
        }

        return await response.json();
    } catch (error) {
        console.error('Error deleting photo:', error);
        throw error;
    }
}

// ==================== UI Functions ====================

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function showView(viewId) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    document.getElementById(viewId).classList.add('active');

    // Update nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    if (viewId === 'home-view') {
        document.getElementById('nav-home').classList.add('active');
    } else if (viewId === 'my-albums-view') {
        document.getElementById('nav-my-albums').classList.add('active');
    }
}

function renderAlbumCard(album, isMyAlbums = false) {
    const card = document.createElement('div');
    card.className = 'album-card';

    const photoCount = album.photos ? album.photos.length : 0;
    const createdDate = new Date(album.created_at).toLocaleDateString();

    card.innerHTML = `
        <h3>${album.name}</h3>
        <p>📸 ${photoCount} photo${photoCount !== 1 ? 's' : ''}</p>
        <p>Created: ${createdDate}</p>
    `;

    if (isMyAlbums) {
        card.addEventListener('click', () => openAlbum(album.id));
    } else {
        card.addEventListener('click', () => openAlbum(album.id));
    }

    return card;
}

async function renderRecentAlbums() {
    const list = document.getElementById('recent-albums-list');

    try {
        // Get all albums from localStorage or API
        const albums = loadAlbumsFromStorage();
        const albumIds = Object.keys(albums);

        if (albumIds.length === 0) {
            list.innerHTML = '<p class="empty-message">No albums yet. Create one to get started!</p>';
            return;
        }

        // Sort by creation date and get last 6
        const recentAlbums = albumIds
            .map(id => albums[id])
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .slice(0, 6);

        list.innerHTML = '';
        recentAlbums.forEach(album => {
            list.appendChild(renderAlbumCard(album));
        });
    } catch (error) {
        console.error('Error rendering recent albums:', error);
        list.innerHTML = '<p class="empty-message">Error loading albums</p>';
    }
}

async function renderMyAlbums() {
    const list = document.getElementById('my-albums-list');

    try {
        const albums = loadAlbumsFromStorage();
        const albumIds = Object.keys(albums);

        if (albumIds.length === 0) {
            list.innerHTML = '<p class="empty-message">No albums yet.</p>';
            return;
        }

        // Sort by creation date (newest first)
        const sortedAlbums = albumIds
            .map(id => albums[id])
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        list.innerHTML = '';
        sortedAlbums.forEach(album => {
            list.appendChild(renderAlbumCard(album, true));
        });
    } catch (error) {
        console.error('Error rendering my albums:', error);
        list.innerHTML = '<p class="empty-message">Error loading albums</p>';
    }
}

function renderPhotoGrid(album) {
    const grid = document.getElementById('photos-grid');

    if (!album.photos || album.photos.length === 0) {
        grid.innerHTML = '<p class="empty-message">No photos yet. Upload some to get started!</p>';
        return;
    }

    grid.innerHTML = '';
    album.photos.forEach(photo => {
        const photoCard = document.createElement('div');
        photoCard.className = 'photo-card';

        photoCard.innerHTML = `
            <img src="/api/photos/${photo.id}" alt="${photo.original_name}" loading="lazy">
            <div class="photo-overlay">
                <div class="photo-actions">
                    <button class="btn btn-secondary" onclick="downloadPhoto('${photo.id}', '${photo.original_name}')">
                        ⬇️
                    </button>
                    <button class="btn btn-danger" onclick="confirmDeletePhoto('${photo.id}')">
                        🗑️
                    </button>
                </div>
            </div>
        `;

        grid.appendChild(photoCard);
    });
}

async function openAlbum(albumId) {
    try {
        state.currentAlbumId = albumId;

        // Check if it's a shared album (from URL)
        const pathParts = window.location.pathname.split('/');
        const isSharedView = pathParts[1] === 'album';

        // Load album data
        const album = await getAlbum(albumId);
        state.albums[albumId] = album;

        // Update UI
        document.getElementById('album-title').textContent = album.name;
        renderPhotoGrid(album);

        // Show/hide share button based on view
        const copyLinkBtn = document.getElementById('copy-link-btn');
        if (isSharedView) {
            copyLinkBtn.style.display = 'block';
        }

        showView('album-view');
    } catch (error) {
        console.error('Error opening album:', error);
        showToast('Failed to load album: ' + error.message, 'error');
    }
}

function downloadPhoto(photoId, filename) {
    const link = document.createElement('a');
    link.href = `/api/photos/${photoId}`;
    link.download = filename;
    link.click();
    showToast('Photo downloaded!', 'success');
}

async function confirmDeletePhoto(photoId) {
    if (confirm('Are you sure you want to delete this photo? This action cannot be undone.')) {
        try {
            await deletePhoto(photoId);
            showToast('Photo deleted successfully', 'success');

            // Reload album
            if (state.currentAlbumId) {
                const album = await getAlbum(state.currentAlbumId);
                state.albums[state.currentAlbumId] = album;
                renderPhotoGrid(album);
            }
        } catch (error) {
            console.error('Error deleting photo:', error);
            showToast('Failed to delete photo: ' + error.message, 'error');
        }
    }
}

function copyShareLink() {
    const albumId = state.currentAlbumId;
    const albumName = document.getElementById('album-title').textContent;
    const shareUrl = `${window.location.origin}/album/${albumId}`;

    navigator.clipboard.writeText(shareUrl).then(() => {
        showToast(`Share link copied! You can share this URL: ${shareUrl}`, 'success');
    }).catch(err => {
        console.error('Failed to copy:', err);
        showToast('Failed to copy link to clipboard', 'error');
    });
}

// ==================== Local Storage Functions ====================

function saveAlbumsToStorage(albums) {
    localStorage.setItem('photo_gallery_albums', JSON.stringify(albums));
}

function loadAlbumsFromStorage() {
    const data = localStorage.getItem('photo_gallery_albums');
    return data ? JSON.parse(data) : {};
}

// ==================== Event Listeners ====================

document.addEventListener('DOMContentLoaded', () => {
    // Navigation
    document.getElementById('nav-home').addEventListener('click', () => {
        showView('home-view');
        renderRecentAlbums();
    });

    document.getElementById('nav-my-albums').addEventListener('click', () => {
        showView('my-albums-view');
        renderMyAlbums();
    });

    // Create Album
    document.getElementById('create-album-btn').addEventListener('click', async () => {
        const nameInput = document.getElementById('album-name');
        const name = nameInput.value.trim();

        if (!name) {
            showToast('Please enter an album name', 'error');
            return;
        }

        try {
            const album = await createAlbum(name);
            const albums = loadAlbumsFromStorage();
            albums[album.id] = album;
            saveAlbumsToStorage(albums);

            nameInput.value = '';
            showToast(`Album "${album.name}" created successfully!`, 'success');
            openAlbum(album.id);
        } catch (error) {
            showToast('Failed to create album: ' + error.message, 'error');
        }
    });

    // Album view back button
    document.getElementById('back-btn').addEventListener('click', () => {
        showView('home-view');
        renderRecentAlbums();
    });

    // Copy share link
    document.getElementById('copy-link-btn').addEventListener('click', copyShareLink);

    // File upload
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');
    const selectFilesBtn = document.getElementById('select-files-btn');

    selectFilesBtn.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', async (e) => {
        const files = Array.from(e.target.files);
        await uploadFiles(files);
        fileInput.value = '';
    });

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');

        const files = Array.from(e.dataTransfer.files);
        uploadFiles(files);
    });

    // Load initial view
    showView('home-view');
    renderRecentAlbums();

    // Check if viewing a shared album
    const pathParts = window.location.pathname.split('/');
    if (pathParts[1] === 'album' && pathParts[2]) {
        const albumId = pathParts[2];
        openAlbum(albumId);
    }
});

async function uploadFiles(files) {
    if (!state.currentAlbumId) {
        showToast('No album selected. Please create or open an album first.', 'error');
        return;
    }

    const imageFiles = files.filter(file => file.type.startsWith('image/'));

    if (imageFiles.length === 0) {
        showToast('No image files selected', 'error');
        return;
    }

    if (imageFiles.length > 0) {
        showToast(`Uploading ${imageFiles.length} photo${imageFiles.length !== 1 ? 's' : ''}...`, 'info');
    }

    let successCount = 0;
    let errorCount = 0;

    for (const file of imageFiles) {
        try {
            const photo = await uploadPhoto(state.currentAlbumId, file);
            successCount++;

            // Update state
            const album = state.albums[state.currentAlbumId];
            if (album && album.photos) {
                album.photos.push(photo);
            }

            // Save to localStorage
            const albums = loadAlbumsFromStorage();
            if (albums[state.currentAlbumId]) {
                albums[state.currentAlbumId].photos = album.photos;
                saveAlbumsToStorage(albums);
            }
        } catch (error) {
            console.error(`Error uploading ${file.name}:`, error);
            errorCount++;
        }
    }

    // Reload album view
    if (state.currentAlbumId) {
        const album = await getAlbum(state.currentAlbumId);
        state.albums[state.currentAlbumId] = album;
        renderPhotoGrid(album);
    }

    if (errorCount === 0) {
        showToast(`Successfully uploaded ${successCount} photo${successCount !== 1 ? 's' : ''}!`, 'success');
    } else if (successCount === 0) {
        showToast(`Failed to upload photos. Please check the file types and try again.`, 'error');
    } else {
        showToast(`Uploaded ${successCount} photo${successCount !== 1 ? 's' : ''}, ${errorCount} failed`, 'error');
    }
}
