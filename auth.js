// ===== GENERATED CREDENTIALS (kept in memory for download) =====
let generatedVoterId = '';
let generatedUsername = '';
let generatedName = '';

// ===== RANDOM VOTER ID GENERATOR =====
function generateVoterId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = 'VS-';
  for (let i = 0; i < 6; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

// ===== PASSWORD STRENGTH METER =====
document.addEventListener('DOMContentLoaded', () => {
  const passInput = document.getElementById('signup-pass');
  if (passInput) {
    passInput.addEventListener('input', function () {
      const val   = this.value;
      const fill  = document.getElementById('strength-fill');
      const label = document.getElementById('strength-label');
      if (!fill || !label) return;

      let score = 0;
      if (val.length >= 6)             score++;
      if (val.length >= 10)            score++;
      if (/[A-Z]/.test(val))           score++;
      if (/[0-9]/.test(val))           score++;
      if (/[^A-Za-z0-9]/.test(val))    score++;

      const levels = [
        { pct: '0%',   color: 'transparent', text: 'Enter a password' },
        { pct: '25%',  color: '#f87171',     text: 'Weak' },
        { pct: '50%',  color: '#fbbf24',     text: 'Fair' },
        { pct: '75%',  color: '#60a5fa',     text: 'Good' },
        { pct: '100%', color: '#4ade80',     text: 'Strong' },
      ];
      const lvl             = levels[Math.min(score, 4)];
      fill.style.width      = lvl.pct;
      fill.style.background = lvl.color;
      label.textContent     = lvl.text;
      label.style.color     = lvl.color;
    });
  }
});

// ===== SWITCH CARDS =====
function switchCard(type) {
  ['login-card', 'signup-card', 'credentials-card'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
  const map = { login: 'login-card', signup: 'signup-card', credentials: 'credentials-card' };
  const target = document.getElementById(map[type]);
  if (target) {
    target.style.display = 'block';
    target.classList.remove('card-enter');
    void target.offsetWidth;
    target.classList.add('card-enter');
  }
}

// ===== TOGGLE PASSWORD =====
function togglePass(inputId, btn) {
  const input = document.getElementById(inputId);
  const icon  = btn.querySelector('i');
  if (input.type === 'password') {
    input.type = 'text';
    icon.classList.replace('fa-eye', 'fa-eye-slash');
  } else {
    input.type = 'password';
    icon.classList.replace('fa-eye-slash', 'fa-eye');
  }
}

// ===== LOGIN (username + password) =====
document.getElementById('login-form').addEventListener('submit', function (e) {
  e.preventDefault();
  const username = document.getElementById('login-id').value.trim();
  const pass     = document.getElementById('login-pass').value;

  // Admin check
  const adminData = JSON.parse(localStorage.getItem('vs_admin') || '{"id":"admin","username":"admin","password":"admin123"}');
  if ((username === adminData.username || username === adminData.id) && pass === adminData.password) {
    sessionStorage.setItem('vs_user', JSON.stringify({ role: 'admin', id: adminData.id, name: 'Administrator' }));
    addLog('Admin logged in');
    window.location.href = 'admin.html';
    return;
  }

  // Voter check — match by username
  const voters = getVoters();
  const voter  = voters.find(v => v.username === username && v.password === pass);
  if (voter) {
    sessionStorage.setItem('vs_user', JSON.stringify({ role: 'voter', id: voter.id, name: voter.name, username: voter.username }));
    addLog(`${voter.name} (@${voter.username}) logged in`);
    window.location.href = 'vote.html';
    return;
  }

  showAlert('login-alert', 'Invalid username or password. Please try again.', 'error');
});

// ===== SIGN UP =====
document.getElementById('signup-form').addEventListener('submit', function (e) {
  e.preventDefault();

  const fullname = document.getElementById('signup-fullname').value.trim();
  const username = document.getElementById('signup-username').value.trim().toLowerCase();
  const email    = document.getElementById('signup-email').value.trim();
  const phone    = document.getElementById('signup-phone').value.trim();
  const pass     = document.getElementById('signup-pass').value;
  const confirm  = document.getElementById('signup-confirm').value;

  // Validations
  if (!fullname || !username || !email || !phone) {
    showAlert('signup-alert', 'Please fill in all fields.', 'error'); return;
  }
  if (username.length < 3) {
    showAlert('signup-alert', 'Username must be at least 3 characters.', 'error'); return;
  }
  if (!/^[a-z0-9_]+$/.test(username)) {
    showAlert('signup-alert', 'Username can only contain letters, numbers, and underscores.', 'error'); return;
  }
  if (pass.length < 6) {
    showAlert('signup-alert', 'Password must be at least 6 characters.', 'error'); return;
  }
  if (pass !== confirm) {
    showAlert('signup-alert', 'Passwords do not match.', 'error'); return;
  }

  const voters = getVoters();

  // Check duplicate username
  if (voters.find(v => v.username === username)) {
    showAlert('signup-alert', 'Username already taken. Choose another.', 'error'); return;
  }
  // Check duplicate email
  if (voters.find(v => v.email === email)) {
    showAlert('signup-alert', 'An account with this email already exists.', 'error'); return;
  }

  // Generate unique Voter ID
  let newVoterId;
  do { newVoterId = generateVoterId(); }
  while (voters.find(v => v.id === newVoterId));

  // Save voter
  const newVoter = {
    id:       newVoterId,   // system Voter ID (for records)
    username,               // what they use to log in
    name:     fullname,
    email,
    phone,
    password: pass,
    voted:    false,
    votedFor: null,
    voteTime: null,
  };
  voters.push(newVoter);
  setVoters(voters);
  addLog(`New voter registered: ${fullname} (@${username}) — ID: ${newVoterId}`);

  // Store for credentials screen
  generatedVoterId  = newVoterId;
  generatedUsername = username;
  generatedName     = fullname;

  // Show credentials
  document.getElementById('show-username').textContent  = username;
  document.getElementById('show-voter-id').textContent  = newVoterId;
  switchCard('credentials');
});

// ===== COPY =====
function copyText(elId, btn) {
  const text = document.getElementById(elId).textContent;
  navigator.clipboard.writeText(text).then(() => {
    btn.innerHTML    = '<i class="fas fa-check"></i>';
    btn.style.color  = '#4ade80';
    setTimeout(() => {
      btn.innerHTML   = '<i class="fas fa-copy"></i>';
      btn.style.color = '';
    }, 2000);
  });
}

// ===== DOWNLOAD =====
function downloadCredentials() {
  const content =
`VoteSecure – Your Account Details
=====================================
Name     : ${generatedName}
Username : ${generatedUsername}
Voter ID : ${generatedVoterId}
Password : (your chosen password)
=====================================
Use your Username + Password to sign in.
Keep your Voter ID for reference.
Do not share this information.`;

  const blob = new Blob([content], { type: 'text/plain' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = `VoteSecure_${generatedUsername}.txt`;
  a.click();
}

// ===== GO TO LOGIN =====
function goToLogin() {
  switchCard('login');
  document.getElementById('login-id').value   = generatedUsername;
  document.getElementById('login-pass').value = '';
  document.getElementById('login-id').focus();
}

// ===== ALERT =====
function showAlert(id, msg, type) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.className   = `alert show ${type}`;
  if (type === 'error') setTimeout(() => el.classList.remove('show'), 4000);
}

// ===== LOGOUT =====
function logout() {
  sessionStorage.removeItem('vs_user');
  window.location.href = 'index.html';
}
