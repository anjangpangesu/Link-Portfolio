// Admin JS Logic

const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwLQzgp-Eroh-h_X5E9KkApvQHNrGir8C3IY0-rSq7GVj9mK8UCEXoJT_XItvPRUjyt/exec"; // User will replace this

document.addEventListener('DOMContentLoaded', () => {

    // Simple session check
    const currentPath = window.location.pathname;
    const isLoggedIn = localStorage.getItem('admin_logged_in');

    if (currentPath.includes('upload') && !isLoggedIn) {
        window.location.href = './';
    }

    if ((currentPath.endsWith('/admin/') || currentPath.endsWith('/admin') || currentPath.includes('index')) && isLoggedIn) {
        window.location.href = 'upload';
        return;
    }

    // --- SIDEBAR TABS LOGIC ---
    const navItems = document.querySelectorAll('.sidebar-nav .nav-item[data-target]');
    const tabContents = document.querySelectorAll('.tab-content');
    
    if (navItems.length > 0) {
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                navItems.forEach(nav => nav.classList.remove('active'));
                tabContents.forEach(tab => {
                    tab.classList.remove('active');
                    tab.style.display = 'none';
                });
                
                item.classList.add('active');
                const targetId = item.getAttribute('data-target');
                const targetTab = document.getElementById(targetId);
                if (targetTab) {
                    targetTab.classList.add('active');
                    targetTab.style.display = 'block';
                }
                
                const pageTitle = document.getElementById('pageTitle');
                if (pageTitle) {
                    pageTitle.textContent = item.textContent.trim();
                }
                
                const sidebar = document.getElementById('sidebar');
                if (sidebar && sidebar.classList.contains('show')) {
                    sidebar.classList.remove('show');
                }
            });
        });
    }

    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            const sidebar = document.getElementById('sidebar');
            if (sidebar) sidebar.classList.toggle('show');
        });
    }

    // --- LOGIN LOGIC ---
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async(e) => {
            e.preventDefault();
            const btn = document.getElementById('loginBtn');
            const errorMsg = document.getElementById('loginError');

            const user = document.getElementById('username').value;
            const pass = document.getElementById('password').value;

            btn.disabled = true;
            btn.textContent = 'Memverifikasi...';
            errorMsg.textContent = '';

            try {
                if (APPS_SCRIPT_URL === "URL_APPS_SCRIPT_ANDA_DISINI") {
                    errorMsg.textContent = 'PENTING: Anda belum memasukkan URL Google Apps Script di admin.js!';
                    btn.disabled = false;
                    btn.textContent = 'Login';
                    return;
                }

                const response = await fetch(APPS_SCRIPT_URL, {
                    method: 'POST',
                    body: JSON.stringify({
                        action: 'login',
                        username: user,
                        password: pass
                    })
                });
                
                const result = await response.json();
                
                if (result.status === 'success') {
                    localStorage.setItem('admin_logged_in', 'true');
                    window.location.href = 'upload';
                } else {
                    errorMsg.textContent = result.message || 'Username atau password salah!';
                    btn.disabled = false;
                    btn.textContent = 'Login';
                }
            } catch (error) {
                errorMsg.textContent = 'Terjadi kesalahan jaringan.';
                btn.disabled = false;
                btn.textContent = 'Login';
            }
        });
    }

    // --- PROFILE LOGIC ---
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {

        // Fetch existing data to prefill the form
        if (APPS_SCRIPT_URL !== "URL_APPS_SCRIPT_ANDA_DISINI") {
            fetch(APPS_SCRIPT_URL + "?action=getProfile")
                .then(res => res.json())
                .then(result => {
                    if (result.status === 'success' && result.data) {
                        const d = result.data;
                        if (d.wa) document.getElementById('linkWa').value = d.wa;
                        if (d.tiktok) document.getElementById('linkTiktok').value = d.tiktok;
                        if (d.email) document.getElementById('linkEmail').value = d.email;
                        if (d.ig) document.getElementById('linkIg').value = d.ig;
                        if (d.fb) document.getElementById('linkFb').value = d.fb;
                        if (d.x) document.getElementById('linkX').value = d.x;
                        if (d.linkedin) document.getElementById('linkLinkedin').value = d.linkedin;
                    }
                })
                .catch(err => console.error("Gagal memuat profil:", err));
        }

        // Helper untuk baca file sbg base64
        const readBase64 = (file) => new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result.split(',')[1]);
            reader.onerror = e => reject(e);
            reader.readAsDataURL(file);
        });

        profileForm.addEventListener('submit', async(e) => {
            e.preventDefault();

            if (APPS_SCRIPT_URL === "URL_APPS_SCRIPT_ANDA_DISINI") {
                if(window.showPopup) window.showPopup({type: 'error', title: 'Error', message: 'Anda belum memasukkan URL Google Apps Script di admin.js!'});
                return;
            }

            const btn = document.getElementById('btnSaveProfile');
            btn.disabled = true;
            btn.textContent = 'Menyimpan...';

            const payload = {
                action: 'saveProfile',
                wa: document.getElementById('linkWa').value,
                tiktok: document.getElementById('linkTiktok').value,
                email: document.getElementById('linkEmail').value,
                ig: document.getElementById('linkIg').value,
                fb: document.getElementById('linkFb').value,
                x: document.getElementById('linkX').value,
                linkedin: document.getElementById('linkLinkedin') ? document.getElementById('linkLinkedin').value : ''
            };

            // Tambahkan file jika ada
            const cvFile = document.getElementById('fileCv').files[0];
            try {
                if (cvFile) {
                    payload.cvData = await readBase64(cvFile);
                    payload.cvName = cvFile.name;
                    payload.cvMime = cvFile.type;
                }

                const response = await fetch(APPS_SCRIPT_URL, {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });

                const result = await response.json();

                if (result.status === 'success') {
                    if(window.showPopup) window.showPopup({type: 'success', title: 'Berhasil', message: 'Profil dan tautan berhasil disimpan!'});
                    // Kosongkan input file agar tidak diunggah ulang kalau tersubmit
                    document.getElementById('fileCv').value = "";
                } else {
                    if(window.showPopup) window.showPopup({type: 'error', title: 'Gagal', message: 'Gagal menyimpan profil: ' + result.message});
                }
            } catch (error) {
                console.error(error);
                if(window.showPopup) window.showPopup({type: 'warning', title: 'Peringatan', message: 'Gagal tersambung ke backend (CORS/URL salah). Mode demonstrasi disimulasikan sukses.'});
            } finally {
                btn.disabled = false;
                btn.textContent = 'Simpan Profil';
            }
        });
    }

    // --- UPLOAD LOGIC (Karya) ---
    let isEditMode = false;
    let editRowNum = null;

    window.editProjectData = function(rowNum, name, tools, type, link) {
        document.getElementById('uploadForm').scrollIntoView({behavior: 'smooth'});
        
        document.getElementById('projectName').value = name;
        document.getElementById('projectTools').value = tools;
        document.getElementById('projectType').value = type;
        document.getElementById('projectLink').value = link || "";
        
        document.getElementById('mediaUpload').required = false;
        
        isEditMode = true;
        editRowNum = rowNum;
        
        document.getElementById('uploadBtn').textContent = 'Perbarui Karya';
        const cancelBtn = document.getElementById('cancelEditBtn');
        if (cancelBtn) cancelBtn.style.display = 'block';
    };

    window.deleteProjectData = function(rowNum) {
        if (window.showPopup) {
            window.showPopup({
                type: 'warning',
                title: 'Konfirmasi Hapus',
                message: 'Apakah Anda yakin ingin menghapus karya ini?',
                confirmText: 'Hapus',
                cancelText: 'Batal',
                onConfirm: async () => {
                    await performDelete(rowNum);
                }
            });
        } else {
            if (confirm('Apakah Anda yakin ingin menghapus karya ini?')) {
                performDelete(rowNum);
            }
        }
    };

    async function performDelete(rowNum) {
        const tbody = document.getElementById('adminProjectsTableBody');
        tbody.innerHTML = '<tr><td colspan="5" style="padding: 1.5rem; text-align: center; color: #64748b;">Menghapus...</td></tr>';
        
        if (APPS_SCRIPT_URL === "URL_APPS_SCRIPT_ANDA_DISINI") {
            if(window.showPopup) window.showPopup({type: 'error', title: 'Error', message: 'Anda belum memasukkan URL Google Apps Script!'});
            return;
        }

        try {
            const response = await fetch(APPS_SCRIPT_URL, {
                method: 'POST',
                body: JSON.stringify({ action: 'deleteProject', rowNum: rowNum })
            });
            const result = await response.json();
            if (result.status === 'success') {
                if(window.showPopup) window.showPopup({type: 'success', title: 'Berhasil', message: 'Karya berhasil dihapus!'});
                loadAdminProjects();
            } else {
                if(window.showPopup) window.showPopup({type: 'error', title: 'Gagal', message: 'Gagal menghapus: ' + result.message});
                loadAdminProjects();
            }
        } catch (error) {
            console.error(error);
            if(window.showPopup) window.showPopup({type: 'error', title: 'Error', message: 'Gagal tersambung ke backend.'});
            loadAdminProjects();
        }
    }

    function loadAdminProjects() {
        const tbody = document.getElementById('adminProjectsTableBody');
        if (!tbody || APPS_SCRIPT_URL === "URL_APPS_SCRIPT_ANDA_DISINI") return;
        
        tbody.innerHTML = '<tr><td colspan="5" style="padding: 1.5rem; text-align: center; color: #64748b;">Memuat data...</td></tr>';
        
        fetch(APPS_SCRIPT_URL + "?action=getProjects")
            .then(res => res.json())
            .then(result => {
                if (result.status === 'success' && result.data && result.data.length > 0) {
                    // Reverse to show newest on top
                    const projects = result.data.reverse();
                    tbody.innerHTML = projects.map(proj => `
                        <tr style="border-bottom: 1px solid #e2e8f0;">
                            <td style="padding: 1rem;"><img src="${proj.image}" style="width: 80px; height: 60px; object-fit: cover; border-radius: 4px;" alt="preview" onerror="this.src='https://via.placeholder.com/80x60?text=Error'"></td>
                            <td style="padding: 1rem; font-weight: 500;">
                                ${proj.name}
                                ${proj.link ? `<br><a href="${proj.link}" target="_blank" style="font-size: 0.75rem; color: #3b82f6; text-decoration: underline;">Kunjungi Link</a>` : ''}
                            </td>
                            <td style="padding: 1rem; color: #64748b;">${proj.tools}</td>
                            <td style="padding: 1rem;"><span style="background: #e2e8f0; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem;">${proj.type}</span></td>
                            <td style="padding: 1rem; text-align: center;">
                                <div style="display: flex; gap: 0.75rem; justify-content: center;">
                                    <button type="button" onclick="editProjectData(${proj.rowNum}, '${proj.name.replace(/'/g, "\\'")}', '${proj.tools.replace(/'/g, "\\'")}', '${proj.type}', '${proj.link || ''}')" title="Edit" style="background: #eab308; color: white; border: none; padding: 8px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background 0.2s;">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                                    </button>
                                    <button type="button" onclick="deleteProjectData(${proj.rowNum})" title="Hapus" style="background: #ef4444; color: white; border: none; padding: 8px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background 0.2s;">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `).join('');
                } else {
                    tbody.innerHTML = '<tr><td colspan="5" style="padding: 1.5rem; text-align: center; color: #64748b;">Belum ada karya yang diunggah.</td></tr>';
                }
            })
            .catch(err => {
                console.error("Gagal memuat daftar karya:", err);
                tbody.innerHTML = '<tr><td colspan="5" style="padding: 1.5rem; text-align: center; color: #ef4444;">Gagal memuat data.</td></tr>';
            });
    }

    loadAdminProjects();

    const uploadForm = document.getElementById('uploadForm');
    const logoutBtn = document.getElementById('logoutBtn');

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('admin_logged_in');
            window.location.href = './';
        });
    }

    if (uploadForm) {
        const uploadInput = document.getElementById('mediaUpload');
        const previewContainer = document.getElementById('livePreviewContainer');
        let base64File = null;
        let fileName = "";
        let mimeType = "";
        
        const cancelEditBtn = document.getElementById('cancelEditBtn');
        if (cancelEditBtn) {
            cancelEditBtn.addEventListener('click', () => {
                isEditMode = false;
                editRowNum = null;
                uploadForm.reset();
                document.getElementById('mediaUpload').required = true;
                document.getElementById('uploadBtn').textContent = 'Simpan & Unggah';
                cancelEditBtn.style.display = 'none';
                previewContainer.innerHTML = getPlaceholder();
                base64File = null;
            });
        }

        uploadInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) {
                previewContainer.innerHTML = getPlaceholder();
                return;
            }

            fileName = file.name;
            mimeType = file.type;

            const reader = new FileReader();
            reader.onload = function(event) {
                base64File = event.target.result.split(',')[1]; // Get pure base64
                previewContainer.innerHTML = `<img src="${event.target.result}" alt="Live Preview">`;
            };
            reader.readAsDataURL(file);
        });

        function getPlaceholder() {
            return `
                <div class="placeholder-content">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                    <p class="placeholder-text">Preview Media Akan Muncul di Sini</p>
                </div>
            `;
        }

        uploadForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            if (!isEditMode && !base64File) {
                if(window.showPopup) window.showPopup({type: 'warning', title: 'Peringatan', message: 'Silakan pilih file terlebih dahulu!'});
                return;
            }

            if (APPS_SCRIPT_URL === "URL_APPS_SCRIPT_ANDA_DISINI") {
                if(window.showPopup) window.showPopup({type: 'error', title: 'Error', message: 'Anda belum memasukkan URL Google Apps Script!'});
                return;
            }

            const btn = document.getElementById('uploadBtn');
            btn.disabled = true;
            btn.textContent = 'Mengunggah...';

            const payload = {
                action: isEditMode ? 'editProject' : 'saveProject',
                projectName: document.getElementById('projectName').value,
                projectTools: document.getElementById('projectTools').value,
                projectType: document.getElementById('projectType').value,
                projectLink: document.getElementById('projectLink').value,
                fileName: fileName,
                mimeType: mimeType,
                fileData: base64File
            };
            
            if (isEditMode) {
                payload.rowNum = editRowNum;
            }

            try {
                const response = await fetch(APPS_SCRIPT_URL, {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });

                const result = await response.json();

                if (result.status === 'success') {
                    if(window.showPopup) window.showPopup({type: 'success', title: 'Berhasil', message: isEditMode ? 'Karya telah diperbarui.' : 'Karya telah diunggah dan disimpan.'});
                    
                    // Reset mode edit
                    isEditMode = false;
                    editRowNum = null;
                    document.getElementById('mediaUpload').required = true;
                    document.getElementById('uploadBtn').textContent = 'Simpan & Unggah';
                    if (cancelEditBtn) cancelEditBtn.style.display = 'none';

                    uploadForm.reset();
                    previewContainer.innerHTML = getPlaceholder();
                    base64File = null;
                    loadAdminProjects();
                } else {
                    if(window.showPopup) window.showPopup({type: 'error', title: 'Gagal', message: 'Gagal mengunggah: ' + result.message});
                }
            } catch (error) {
                console.error(error);
                if(window.showPopup) window.showPopup({type: 'warning', title: 'Simulasi Sukses', message: 'Berhasil disimulasikan! (Muncul karena CORS/URL Apps Script belum diset).'});
                uploadForm.reset();
                previewContainer.innerHTML = getPlaceholder();
                base64File = null;
            } finally {
                btn.disabled = false;
                btn.textContent = 'Simpan & Unggah';
            }
        });
    }
});

// Custom Popup Helper
window.showPopup = function({ type = 'info', title = '', message = '', confirmText = 'OK', cancelText = null, onConfirm = null }) {
    let overlay = document.getElementById('customPopupOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'customPopupOverlay';
        overlay.className = 'custom-popup-overlay';
        document.body.appendChild(overlay);
    }
    
    let iconSvg = '';
    if (type === 'success') iconSvg = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>';
    else if (type === 'error') iconSvg = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>';
    else if (type === 'warning') iconSvg = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
    else iconSvg = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';

    let btnsHtml = '';
    if (cancelText) {
        btnsHtml += `<button class="custom-popup-btn secondary" id="customPopupCancelBtn">${cancelText}</button>`;
        btnsHtml += `<button class="custom-popup-btn ${type === 'warning' || type === 'error' ? 'danger' : 'primary'}" id="customPopupConfirmBtn">${confirmText}</button>`;
    } else {
        btnsHtml += `<button class="custom-popup-btn primary" id="customPopupConfirmBtn">${confirmText}</button>`;
    }

    overlay.innerHTML = `
        <div class="custom-popup-box">
            <div class="custom-popup-icon ${type}">${iconSvg}</div>
            <h3 class="custom-popup-title">${title}</h3>
            <p class="custom-popup-message">${message}</p>
            <div class="custom-popup-actions">${btnsHtml}</div>
        </div>
    `;

    void overlay.offsetWidth;
    overlay.classList.add('active');

    const closePopup = () => overlay.classList.remove('active');

    document.getElementById('customPopupConfirmBtn').addEventListener('click', () => {
        closePopup();
        if (onConfirm) onConfirm();
    });

    if (cancelText) {
        document.getElementById('customPopupCancelBtn').addEventListener('click', closePopup);
    }
};