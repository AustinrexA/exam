document.addEventListener('DOMContentLoaded', () => {
    // Authentication Check
    const token = localStorage.getItem('aifocuz_token');
    if (!token) {
        window.location.href = '/login';
        return;
    }

    // Update UI with logged-in user
    const savedName  = localStorage.getItem('aifocuz_user');
    const savedEmail = localStorage.getItem('aifocuz_email');
    const displayName = savedName || (savedEmail ? savedEmail.split('@')[0] : 'Admin');
    const userNameEl = document.querySelector('.user-name');
    const avatarEl   = document.querySelector('.avatar');
    if (userNameEl) userNameEl.textContent = displayName;
    if (avatarEl)   avatarEl.textContent   = displayName.charAt(0).toUpperCase();

    // User name click → toggle logout dropdown
    const userInfoBtn = document.getElementById('userInfoBtn');
    const userProfile = document.getElementById('userProfile');
    if (userInfoBtn && userProfile) {
        userInfoBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            userProfile.classList.toggle('show-dropdown');
        });
        document.addEventListener('click', (e) => {
            if (!userProfile.contains(e.target)) {
                userProfile.classList.remove('show-dropdown');
            }
        });
    }

    // Logout logic
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('aifocuz_token');
            localStorage.removeItem('aifocuz_user');
            localStorage.removeItem('aifocuz_email');
            window.location.href = '/login';
        });
    }

    // Navigation logic
    const menuItems = document.querySelectorAll('.menu-item');
    const pages = document.querySelectorAll('.page');
    
    // Sidebar toggle logic
    const menuToggleBtn = document.getElementById('menuToggleBtn');
    const sidebar = document.querySelector('.sidebar');
    
    if (menuToggleBtn && sidebar) {
        menuToggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
            document.body.classList.toggle('sidebar-closed');
        });
    }

    // Navigation logic
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all menu items
            menuItems.forEach(nav => nav.classList.remove('active'));
            
            // Add active class to clicked item
            item.classList.add('active');
            
            // Hide all pages
            pages.forEach(page => page.classList.remove('active'));
            
            // Show corresponding page
            const targetPageId = 'page-' + item.getAttribute('data-page');
            const targetPage = document.getElementById(targetPageId);
            if (targetPage) {
                targetPage.classList.add('active');
            }
        });
    });

    // Modal logic
    const diskSpaceCard = document.getElementById('diskSpaceCard');
    const modal = document.getElementById('diskSpaceModal');
    const closeBtn = document.getElementById('closeModalBtn');

    if (diskSpaceCard) {
        diskSpaceCard.addEventListener('click', () => {
            modal.classList.add('active');
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });
    }

    // Services Modal logic
    const servicesCard = document.getElementById('servicesCard');
    const servicesModal = document.getElementById('servicesModal');
    const closeServicesModalBtn = document.getElementById('closeServicesModalBtn');

    if (servicesCard) {
        servicesCard.addEventListener('click', () => {
            servicesModal.classList.add('active');
        });
    }

    if (closeServicesModalBtn) {
        closeServicesModalBtn.addEventListener('click', () => {
            servicesModal.classList.remove('active');
        });
    }

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
        if (e.target === servicesModal) {
            servicesModal.classList.remove('active');
        }
    });
    // Execute action via API
    const executeBtn = document.getElementById('executeBtn');
    const serverNameInput = document.getElementById('serverNameInput');
    const actionSelect = document.getElementById('actionSelect');
    const emailInput = document.getElementById('usernameInput');

    if (executeBtn) {
        executeBtn.addEventListener('click', async () => {
            const serverName = serverNameInput.value;
            const action = actionSelect.value;
            const email = emailInput ? emailInput.value : (localStorage.getItem('aifocuz_email') || '');

            if (!serverName) {
                alert('Please fill in Server Name');
                return;
            }

            try {
                // Change button state
                const originalText = executeBtn.innerText;
                executeBtn.innerText = 'Executing...';
                executeBtn.disabled = true;

                const response = await fetch('/api/execute-task', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ serverName, action, email })
                });

                const data = await response.json();

                if (data.success) {
                    // Update output section
                    const activePage = document.querySelector('.page.active');
                    const outputContainer = activePage.querySelector('.output-container');
                    outputContainer.innerHTML = `
                        <div style="color: var(--primary-navy);">
                            <p><strong>Status:</strong> Success</p>
                            <p><strong>Action:</strong> ${action}</p>
                            <p><strong>Server:</strong> ${serverName}</p>
                            <p><strong>Task ID:</strong> ${data.taskId}</p>
                            <p><strong>Message:</strong> ${data.message}</p>
                        </div>
                    `;
                    
                    // Close modal and reset fields
                    modal.classList.remove('active');
                    serverNameInput.value = '';
                    if (emailInput) emailInput.value = '';
                    document.getElementById('passwordInput').value = '';
                } else {
                    alert('Error executing task: ' + data.message);
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Failed to connect to the server.');
            } finally {
                executeBtn.innerText = 'Execute Action';
                executeBtn.disabled = false;
            }
        });
    }

    // Execute Service Action via API
    const executeServiceBtn = document.getElementById('executeServiceBtn');
    const desktopNameInput = document.getElementById('desktopNameInput');
    const serviceNameInput = document.getElementById('serviceNameInput');
    const serviceActionSelect = document.getElementById('serviceActionSelect');

    if (executeServiceBtn) {
        executeServiceBtn.addEventListener('click', async () => {
            const desktopName = desktopNameInput ? desktopNameInput.value.trim() : '.';
            const serviceName = serviceNameInput.value.trim();
            const action = serviceActionSelect.value;

            if (!desktopName) {
                alert('Please enter a Desktop / Computer Name');
                return;
            }
            if (!serviceName) {
                alert('Please enter a Service Name');
                return;
            }

            try {
                // Change button state
                const originalText = executeServiceBtn.innerText;
                executeServiceBtn.innerText = 'Executing...';
                executeServiceBtn.disabled = true;

                const response = await fetch('/api/manage-service', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ desktopName, serviceName, action })
                });

                const data = await response.json();

                if (data.success) {
                    // Update output section for Application page
                    const activePage = document.querySelector('.page.active');
                    const outputContainer = activePage.querySelector('.output-container');
                    outputContainer.innerHTML = `
                        <div style="color: var(--primary-navy); font-family: var(--font-family); line-height: 1.8;">
                            <p><strong>Status:</strong> ✅ ${data.status || 'Success'}</p>
                            <p><strong>Desktop:</strong> ${desktopName}</p>
                            <p><strong>Service:</strong> ${serviceName}</p>
                            <p><strong>Action:</strong> ${action}</p>
                            <p><strong>Message:</strong> ${data.message}</p>
                        </div>
                    `;
                    
                    // Close modal and reset fields
                    servicesModal.classList.remove('active');
                    if (desktopNameInput) desktopNameInput.value = '';
                    serviceNameInput.value = '';
                } else {
                    // Show error in output section instead of alert
                    const activePage = document.querySelector('.page.active');
                    const outputContainer = activePage.querySelector('.output-container');
                    outputContainer.innerHTML = `
                        <div style="color: #c0392b; font-family: var(--font-family); line-height: 1.6;">
                            <p><strong>Status:</strong> ❌ Failed</p>
                            <p><strong>Action:</strong> ${action}</p>
                            <p><strong>Service:</strong> ${serviceName}</p>
                            <p style="margin-top:10px; padding: 10px; background:#fff0f0; border-left: 3px solid #c0392b; border-radius:4px; font-size:12px; word-break:break-word;"><strong>Error:</strong> ${data.message}</p>
                            <p style="margin-top:8px; font-size:12px; color:#888;">💡 Tip: Some services (e.g. AppReadiness, WinDefend) require SYSTEM-level access and cannot be controlled. Try services like <strong>Spooler</strong> or <strong>wuauserv</strong>.</p>
                        </div>
                    `;
                    // Close modal
                    servicesModal.classList.remove('active');
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Failed to connect to the server.');
            } finally {
                executeServiceBtn.innerText = 'Execute Action';
                executeServiceBtn.disabled = false;
            }
        });
    }

    // Function to load and display recent tasks to persist across refresh
    async function loadRecentTasks() {
        try {
            const response = await fetch('/api/tasks', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            
            if (data.success && data.tasks && data.tasks.length > 0) {
                const latestTask = data.tasks[0];
                const outputHtml = `
                    <div style="color: var(--primary-navy);">
                        <p><strong>Status:</strong> Success</p>
                        <p><strong>Action:</strong> ${latestTask.action}</p>
                        <p><strong>Server:</strong> ${latestTask.server_name}</p>
                        <p><strong>Task ID:</strong> ${latestTask.id}</p>
                        <p><strong>Message:</strong> Action executed successfully</p>
                    </div>
                `;
                
                // Update only the Infrastructure page output container
                const infraOutputContainer = document.querySelector('#page-infrastructure .output-container');
                if (infraOutputContainer) {
                    infraOutputContainer.innerHTML = outputHtml;
                }
            }
        } catch (error) {
            console.error('Error loading tasks:', error);
        }
    }

    // Call this on page load to restore previous output
    loadRecentTasks();
});
