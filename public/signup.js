document.addEventListener('DOMContentLoaded', () => {
    // Redirect if already logged in
    if (localStorage.getItem('aifocuz_token')) {
        window.location.href = '/';
        return;
    }

    const form      = document.getElementById('signupForm');
    const nameEl    = document.getElementById('full_name');
    const emailEl   = document.getElementById('email');
    const passEl    = document.getElementById('password');
    const formMsg   = document.getElementById('formMsg');
    const submitBtn = document.getElementById('submitBtn');
    const spinner   = document.getElementById('spinner');
    const btnLabel  = submitBtn.querySelector('.btn-label');
    const togglePw  = document.getElementById('togglePw');
    const eyeIcon   = document.getElementById('eyeIcon');
    const pwBar     = document.getElementById('pwBar');
    const pwLabel   = document.getElementById('pwLabel');

    // Toggle password visibility
    togglePw.addEventListener('click', () => {
        const isText = passEl.type === 'text';
        passEl.type = isText ? 'password' : 'text';
        eyeIcon.innerHTML = isText
            ? '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'
            : '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>';
    });

    // Password strength meter
    passEl.addEventListener('input', () => {
        const val = passEl.value;
        let score = 0;
        if (val.length >= 8) score++;
        if (/[A-Z]/.test(val)) score++;
        if (/[0-9]/.test(val)) score++;
        if (/[^A-Za-z0-9]/.test(val)) score++;

        const colors  = ['#dc2626', '#f97316', '#eab308', '#16a34a'];
        const labels  = ['Weak', 'Fair', 'Good', 'Strong'];
        const widths  = ['25%', '50%', '75%', '100%'];

        if (val.length === 0) {
            pwBar.style.width = '0';
            pwLabel.textContent = '';
        } else {
            const idx = Math.max(0, score - 1);
            pwBar.style.width = widths[idx];
            pwBar.style.backgroundColor = colors[idx];
            pwLabel.textContent = labels[idx];
            pwLabel.style.color = colors[idx];
        }
    });

    function setMsg(msg, type = 'error') {
        formMsg.textContent = msg;
        formMsg.className = `form-msg ${type}`;
    }

    function setLoading(loading) {
        submitBtn.disabled = loading;
        spinner.style.display = loading ? 'inline-flex' : 'none';
        btnLabel.textContent = loading ? 'Creating account…' : 'Create Account';
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        setMsg('');

        const full_name = nameEl ? nameEl.value.trim() : '';
        const email     = emailEl.value.trim();
        const password  = passEl.value;

        if (!email || !password) {
            setMsg('Email and password are required');
            return;
        }

        if (password.length < 6) {
            setMsg('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            const res  = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, full_name })
            });
            const data = await res.json();

            if (data.success) {
                localStorage.setItem('aifocuz_token', data.token);
                localStorage.setItem('aifocuz_user', data.user.name || email);
                localStorage.setItem('aifocuz_email', data.user.email || email);
                setMsg('Account created! Taking you to the dashboard…', 'success');
                setTimeout(() => window.location.href = '/', 1000);
            } else {
                setMsg(data.message || 'Could not create account');
                setLoading(false);
            }
        } catch (err) {
            console.error(err);
            setMsg('Could not connect to the server');
            setLoading(false);
        }
    });
});
