document.addEventListener('DOMContentLoaded', () => {
    // Redirect if already logged in
    if (localStorage.getItem('aifocuz_token')) {
        window.location.href = '/';
        return;
    }

    const form      = document.getElementById('loginForm');
    const emailEl   = document.getElementById('email');
    const passEl    = document.getElementById('password');
    const formMsg   = document.getElementById('formMsg');
    const submitBtn = document.getElementById('submitBtn');
    const spinner   = document.getElementById('spinner');
    const btnLabel  = submitBtn.querySelector('.btn-label');
    const togglePw  = document.getElementById('togglePw');
    const eyeIcon   = document.getElementById('eyeIcon');

    // Toggle password visibility
    togglePw.addEventListener('click', () => {
        const isText = passEl.type === 'text';
        passEl.type = isText ? 'password' : 'text';
        eyeIcon.innerHTML = isText
            ? '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'
            : '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>';
    });

    function setMsg(msg, type = 'error') {
        formMsg.textContent = msg;
        formMsg.className = `form-msg ${type}`;
    }

    function setLoading(loading) {
        submitBtn.disabled = loading;
        spinner.style.display = loading ? 'inline-flex' : 'none';
        btnLabel.textContent = loading ? 'Signing in…' : 'Sign In';
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        setMsg('');

        const email    = emailEl.value.trim();
        const password = passEl.value;

        if (!email || !password) {
            setMsg('Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            const res  = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();

            if (data.success) {
                localStorage.setItem('aifocuz_token', data.token);
                localStorage.setItem('aifocuz_user', data.user.name || email);
                localStorage.setItem('aifocuz_email', data.user.email || email);
                setMsg('Login successful! Redirecting…', 'success');
                setTimeout(() => window.location.href = '/', 800);
            } else {
                setMsg(data.message || 'Invalid credentials');
                setLoading(false);
            }
        } catch (err) {
            console.error(err);
            setMsg('Could not connect to the server');
            setLoading(false);
        }
    });
});
