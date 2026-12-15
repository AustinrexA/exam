// ==========================================
// AIFOCUZ Premium Auth Module — auth.js
// ==========================================

// ── View Navigation ──
function goTo(viewName) {
    const views = document.querySelectorAll('.view');
    views.forEach(v => v.classList.remove('active'));

    const target = document.getElementById('view-' + viewName);
    if (target) {
        target.classList.add('active');
    }
}

// ── Theme Toggle ──
function toggleTheme() {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    document.getElementById('sunIco').style.display = isDark ? 'none' : 'block';
    document.getElementById('moonIco').style.display = isDark ? 'block' : 'none';
}

// ── Password Eye Toggle ──
function toggleEye(inputId, btn) {
    const input = document.getElementById(inputId);
    const isPass = input.type === 'password';
    input.type = isPass ? 'text' : 'password';

    btn.innerHTML = isPass
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
}

// ── Form Helper ──
function setMsg(id, text, type) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = text;
        el.className = 'form-msg ' + type;
    }
}

// ── Particle Canvas Background ──
function initParticles() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w, h;
    function resize() {
        w = canvas.width = canvas.parentElement.offsetWidth;
        h = canvas.height = canvas.parentElement.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const particles = [];
    for (let i = 0; i < 40; i++) {
        particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            r: Math.random() * 2 + 0.5
        });
    }

    function draw() {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.4)';

        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0) p.x = w;
            if (p.x > w) p.x = 0;
            if (p.y < 0) p.y = h;
            if (p.y > h) p.y = 0;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        });
        requestAnimationFrame(draw);
    }
    draw();
}

// ── Form Submissions ──
document.addEventListener('DOMContentLoaded', () => {

    // Auto-redirect if already logged in
    if (localStorage.getItem('aifocuz_token')) {
        window.location.href = '/';
        return;
    }

    initParticles();

    // Sign In
    const signinForm = document.getElementById('signinForm');
    if (signinForm) {
        signinForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('si_email').value.trim();
            const password = document.getElementById('si_pass').value;
            const btn = signinForm.querySelector('button[type="submit"]');

            if (!email || !password) { setMsg('si_msg', 'Email and password are required.', 'error'); return; }

            btn.disabled = true; btn.innerHTML = '<div class="spinner"></div> Signing in...';
            try {
                const res = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await res.json();

                if (data.success) {
                    localStorage.setItem('aifocuz_token', data.token);
                    localStorage.setItem('aifocuz_user', data.user.name || email);
                    localStorage.setItem('aifocuz_email', data.user.email || email);
                    setMsg('si_msg', 'Success! Redirecting...', 'success');
                    setTimeout(() => window.location.href = '/', 600);
                } else {
                    setMsg('si_msg', data.message || 'Invalid credentials.', 'error');
                    btn.disabled = false; btn.innerHTML = 'Sign In <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
                }
            } catch (err) {
                setMsg('si_msg', 'Server error. Please try again later.', 'error');
                btn.disabled = false; btn.innerHTML = 'Sign In <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
            }
        });
    }

    // Sign Up
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const full_name = document.getElementById('su_name').value.trim();
            const email = document.getElementById('su_email').value.trim();
            const phone = document.getElementById('su_phone').value.trim();
            const company = document.getElementById('su_company').value.trim();
            const password = document.getElementById('su_pass').value;
            const confirm = document.getElementById('su_confirm').value;
            const terms = document.getElementById('su_terms').checked;
            const btn = signupForm.querySelector('button[type="submit"]');

            if (!email || !password) { setMsg('su_msg', 'Email and password are required.', 'error'); return; }
            if (password !== confirm) { setMsg('su_msg', 'Passwords do not match.', 'error'); return; }
            if (!terms) { setMsg('su_msg', 'Please accept the Terms & Conditions.', 'error'); return; }

            btn.disabled = true; btn.innerHTML = '<div class="spinner"></div> Creating Account...';
            try {
                const res = await fetch('/api/auth/signup', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password, full_name, phone, company })
                });
                const data = await res.json();

                if (data.success) {
                    // Redirect to verification view instead of auto-login
                    document.getElementById('verifyEmailDisplay').textContent = email;
                    goTo('verify');
                    // We DO NOT log them in immediately, they must verify first.
                    // (Mock flow: they'll just click "Back to Login" later).
                } else {
                    setMsg('su_msg', data.message || 'Error creating account.', 'error');
                    btn.disabled = false; btn.innerHTML = 'Create Account <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
                }
            } catch (err) {
                setMsg('su_msg', 'Server error. Please try again later.', 'error');
                btn.disabled = false; btn.innerHTML = 'Create Account <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>';
            }
        });
    }

    // Forgot Password
    const forgotForm = document.getElementById('forgotForm');
    if (forgotForm) {
        forgotForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('fp_email').value.trim();
            const btn = forgotForm.querySelector('button[type="submit"]');

            if (!email) { setMsg('fp_msg', 'Please enter your email.', 'error'); return; }

            btn.disabled = true; btn.innerHTML = '<div class="spinner"></div> Sending...';
            // Mock forgot password flow
            setTimeout(() => {
                setMsg('fp_msg', 'Reset link sent to your email address.', 'success');
                btn.innerHTML = 'Sent!';
                setTimeout(() => {
                    goTo('signin');
                    btn.disabled = false;
                    btn.innerHTML = 'Send Reset Link <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>';
                    setMsg('fp_msg', '', '');
                }, 3000);
            }, 1000);
        });
    }
});
