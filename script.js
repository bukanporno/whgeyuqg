class MediaShare {
    constructor() {
        this.files = JSON.parse(localStorage.getItem('mediaFiles')) || [];
        this.selectedFiles = [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderFiles();
        this.updateFileCount();
    }

    bindEvents() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');
        const uploadBtn = document.getElementById('uploadBtn');
        const searchInput = document.getElementById('searchInput');

        // Upload area events
        uploadArea.addEventListener('click', () => fileInput.click());
        uploadArea.addEventListener('dragover', this.handleDragOver.bind(this));
        uploadArea.addEventListener('dragleave', this.handleDragLeave.bind(this));
        uploadArea.addEventListener('drop', this.handleDrop.bind(this));

        fileInput.addEventListener('change', this.handleFilesSelect.bind(this));
        uploadBtn.addEventListener('click', this.uploadFiles.bind(this));
        searchInput.addEventListener('input', this.searchFiles.bind(this));
    }

    handleDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.currentTarget.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files);
        this.processFiles(files);
    }

    handleFilesSelect(e) {
        const files = Array.from(e.target.files);
        this.processFiles(files);
    }

    processFiles(files) {
        this.selectedFiles = files;
        const uploadArea = document.getElementById('uploadArea');
        const uploadBtn = document.getElementById('uploadBtn');
        
        if (files.length > 0) {
            uploadArea.innerHTML = `
                <div class="upload-icon">✅</div>
                <p>${files.length} file siap di-upload</p>
            `;
            uploadBtn.disabled = false;
        }
    }

    async uploadFiles() {
        const uploadBtn = document.getElementById('uploadBtn');
        uploadBtn.textContent = 'Uploading...';
        uploadBtn.disabled = true;

        for (let file of this.selectedFiles) {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                const fileData = {
                    id: Date.now() + Math.random(),
                    name: file.name,
                    type: file.type,
                    size: this.formatFileSize(file.size),
                    data: e.target.result,
                    date: new Date().toLocaleString('id-ID')
                };
                
                this.files.unshift(fileData);
                this.saveFiles();
            };
            
            if (file.type.startsWith('image/')) {
                reader.readAsDataURL(file);
            } else {
                reader.readAsDataURL(file);
            }
        }

        this.renderFiles();
        this.updateFileCount();
        
        // Reset upload area
        setTimeout(() => {
            document.getElementById('uploadArea').innerHTML = `
                <div class="upload-icon">📁</div>
                <p>Klik atau drag & drop foto/video</p>
            `;
            document.getElementById('fileInput').value = '';
            uploadBtn.textContent = 'Upload Files';
            uploadBtn.disabled = true;
            this.selectedFiles = [];
        }, 1500);
    }

    renderFiles(filter = '') {
        const grid = document.getElementById('filesGrid');
        
        if (this.files.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📂</div>
                    <h3>Belum ada file</h3>
                    <p>Upload foto atau video pertama kamu!</p>
                </div>
            `;
            return;
        }

        const filteredFiles = this.files.filter(file => 
            file.name.toLowerCase().includes(filter.toLowerCase())
        );

        grid.innerHTML = filteredFiles.map(file => `
            <div class="file-item" data-id="${file.id}">
                <div class="file-preview">
                    ${file.type.startsWith('image/') ? 
                        `<img src="${file.data}" alt="${file.name}" class="file-preview">` :
                        `<video src="${file.data}" class="file-video" muted></video>`
                    }
                </div>
                <div class="file-info">
                    <div class="file-name">${file.name}</div>
                    <div style="font-size: 0.8em; color: #666; margin-bottom: 10px;">
                        ${file.size} • ${file.date}
                    </div>
                    <div class="file-actions">
                        <button class="btn btn-download" onclick="mediaShare.downloadFile('${file.id}')">
                            ⬇️ Download
                        </button>
                        <button class="btn btn-delete" onclick="mediaShare.deleteFile('${file.id}')">
                            🗑️ Hapus
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    downloadFile(id) {
        const file = this.files.find(f => f.id == id);
        if (!file) return;

        const link = document.createElement('a');
        link.href = file.data;
        link.download = file.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    deleteFile(id) {
        if (confirm('Hapus file ini?')) {
            this.files = this.files.filter(f => f.id != id);
            this.saveFiles();
            this.renderFiles(document.getElementById('searchInput').value);
            this.updateFileCount();
        }
    }

    searchFiles(e) {
        this.renderFiles(e.target.value);
    }

    updateFileCount() {
        document.getElementById('fileCount').textContent = this.files.length;
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    saveFiles() {
        localStorage.setItem('mediaFiles', JSON.stringify(this.files));
    }
}

// Initialize app
const mediaShare = new MediaShare();