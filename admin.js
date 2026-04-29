// ===== ADMIN DASHBOARD =====

// Auth guard
const userRaw = sessionStorage.getItem('vs_user');
if (!userRaw) {
  window.location.href = 'index.html';
} else {
  const user = JSON.parse(userRaw);
  if (user.role !== 'admin') window.location.href = 'index.html';
}

// Auto-refresh every 5 seconds
setInterval(refreshAll, 5000);

window.onload = () => {
  refreshAll();
  loadSettings();
};

function refreshAll() {
  updateStats();
  renderResults();
  renderVoters();
  renderCandidatesAdmin();
  renderLogs();
  renderLeader();
  renderActivity();
}

// ===== TABS =====
function showTab(name, el) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById(`tab-${name}`).classList.add('active');
  el.classList.add('active');
  document.getElementById('topbar-title').textContent = el.textContent.trim();
  refreshAll();
}

// ===== STATS =====
function updateStats() {
  const voters = getVoters();
  const cast = voters.filter(v => v.voted).length;
  const total = voters.length;
  const pct = total > 0 ? Math.round((cast / total) * 100) : 0;

  document.getElementById('stat-votes-cast').textContent = cast;
  document.getElementById('stat-pending').textContent = total - cast;
  document.getElementById('stat-turnout').textContent = pct + '%';
  document.getElementById('stat-total-voters').textContent = total;
  document.getElementById('turnout-fill').style.width = pct + '%';
  document.getElementById('turnout-label').textContent = `${cast} / ${total} voters`;
}

// ===== LEADER =====
function renderLeader() {
  const candidates = getCandidates();
  const sorted = [...candidates].sort((a, b) => b.votes - a.votes);
  const leader = sorted[0];
  const el = document.getElementById('leader-display');

  if (!leader || leader.votes === 0) {
    el.innerHTML = '<p class="no-data">No votes cast yet</p>';
    return;
  }

  const total = candidates.reduce((s, c) => s + c.votes, 0);
  const pct = total > 0 ? Math.round((leader.votes / total) * 100) : 0;

  el.innerHTML = `
    <div class="leader-card" style="border-left: 4px solid ${leader.color}">
      <div class="leader-emoji">${leader.emoji}</div>
      <div class="leader-info">
        <h3>${leader.name}</h3>
        <span>${leader.party}</span>
        <div class="leader-votes">${leader.votes} votes (${pct}%)</div>
      </div>
    </div>
  `;
}

// ===== ACTIVITY =====
function renderActivity() {
  const logs = getLogs().slice(0, 5);
  const el = document.getElementById('activity-list');
  if (!logs.length) {
    el.innerHTML = '<p class="no-data">No activity yet</p>';
    return;
  }
  el.innerHTML = logs.map(l => `
    <div class="activity-item">
      <i class="fas fa-circle-dot"></i>
      <span>${l.message}</span>
      <span class="activity-time">${l.time}</span>
    </div>
  `).join('');
}

// ===== RESULTS =====
function renderResults() {
  const candidates = getCandidates();
  const total = candidates.reduce((s, c) => s + c.votes, 0);
  const sorted = [...candidates].sort((a, b) => b.votes - a.votes);
  const el = document.getElementById('results-list');

  el.innerHTML = sorted.map((c, i) => {
    const pct = total > 0 ? Math.round((c.votes / total) * 100) : 0;
    return `
      <div class="result-row">
        <div class="result-rank">${i + 1}</div>
        <div class="result-emoji">${c.emoji}</div>
        <div class="result-info">
          <div class="result-name">${c.name} <span class="result-party">${c.party}</span></div>
          <div class="result-bar-wrap">
            <div class="result-bar">
              <div class="result-fill" style="width:${pct}%; background:${c.color}"></div>
            </div>
            <span class="result-pct">${pct}%</span>
          </div>
        </div>
        <div class="result-votes">${c.votes} <small>votes</small></div>
      </div>
    `;
  }).join('');
}

function refreshResults() {
  renderResults();
  showToast('Results refreshed');
}

// ===== VOTERS =====
function renderVoters(filter = '') {
  const voters = getVoters();
  const candidates = getCandidates();
  const tbody = document.getElementById('voters-tbody');
  const filtered = voters.filter(v =>
    v.name.toLowerCase().includes(filter.toLowerCase()) ||
    v.id.toLowerCase().includes(filter.toLowerCase())
  );

  tbody.innerHTML = filtered.map((v, i) => {
    const votedFor = v.votedFor ? candidates.find(c => c.id === v.votedFor) : null;
    return `
      <tr>
        <td>${i + 1}</td>
        <td><code>${v.id}</code></td>
        <td>${v.username ? `<span style="color:var(--primary)">@${v.username}</span>` : '—'}</td>
        <td>${v.name}</td>
        <td><span class="badge ${v.voted ? 'badge-green' : 'badge-orange'}">${v.voted ? 'Voted' : 'Pending'}</span></td>
        <td>${votedFor ? `${votedFor.emoji} ${votedFor.name}` : '—'}</td>
        <td>${v.voteTime || '—'}</td>
        <td>
          ${v.voted ? `<button class="btn btn-danger xs" onclick="resetVoter('${v.id}')"><i class="fas fa-undo"></i> Reset</button>` : '—'}
        </td>
      </tr>
    `;
  }).join('');
}

function filterVoters(val) {
  renderVoters(val);
}

function resetVoter(voterId) {
  const voters = getVoters();
  const candidates = getCandidates();
  const vIdx = voters.findIndex(v => v.id === voterId);
  if (vIdx === -1) return;

  const voter = voters[vIdx];
  if (voter.votedFor) {
    const cIdx = candidates.findIndex(c => c.id === voter.votedFor);
    if (cIdx !== -1 && candidates[cIdx].votes > 0) candidates[cIdx].votes -= 1;
    setCandidates(candidates);
  }

  voters[vIdx].voted = false;
  voters[vIdx].votedFor = null;
  voters[vIdx].voteTime = null;
  setVoters(voters);
  addLog(`Admin reset vote for ${voter.name}`);
  refreshAll();
  showToast(`Vote reset for ${voter.name}`);
}

function exportVoters() {
  const voters = getVoters();
  const candidates = getCandidates();
  let csv = 'Voter ID,Username,Name,Status,Voted For,Time\n';
  voters.forEach(v => {
    const c = v.votedFor ? candidates.find(x => x.id === v.votedFor) : null;
    csv += `${v.id},${v.username || ''},${v.name},${v.voted ? 'Voted' : 'Pending'},${c ? c.name : ''},${v.voteTime || ''}\n`;
  });
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'voters.csv';
  a.click();
  showToast('Voters exported as CSV');
}

// ===== CANDIDATES ADMIN =====
function renderCandidatesAdmin() {
  const candidates = getCandidates();
  const el = document.getElementById('candidates-admin-grid');
  el.innerHTML = candidates.map(c => `
    <div class="candidate-admin-card" style="border-top: 3px solid ${c.color}">
      <div class="cac-emoji">${c.emoji}</div>
      <div class="cac-info">
        <h4>${c.name}</h4>
        <span>${c.party}</span>
        <div class="cac-votes">${c.votes} votes</div>
      </div>
      <button class="btn btn-danger xs" onclick="removeCandidate(${c.id})">
        <i class="fas fa-trash"></i>
      </button>
    </div>
  `).join('');
}

function openAddCandidate() {
  document.getElementById('add-candidate-modal').classList.add('show');
}

function closeAddCandidate() {
  document.getElementById('add-candidate-modal').classList.remove('show');
}

function addCandidate() {
  const name = document.getElementById('new-candidate-name').value.trim();
  const party = document.getElementById('new-candidate-party').value.trim();
  const emoji = document.getElementById('new-candidate-emoji').value.trim() || '🗳️';

  if (!name || !party) { showToast('Please fill in all fields', 'error'); return; }

  const candidates = getCandidates();
  const colors = ['#6c63ff','#f093fb','#4facfe','#43e97b','#f7971e','#f5576c','#a18cd1','#fda085','#84fab0','#30cfd0'];
  const newId = Math.max(...candidates.map(c => c.id)) + 1;

  candidates.push({
    id: newId,
    name,
    party,
    emoji,
    votes: 0,
    color: colors[newId % colors.length]
  });
  setCandidates(candidates);
  addLog(`Admin added candidate: ${name}`);
  closeAddCandidate();
  refreshAll();
  showToast(`${name} added as candidate`);
}

function removeCandidate(id) {
  const candidates = getCandidates();
  const c = candidates.find(x => x.id === id);
  if (!c) return;
  if (!confirm(`Remove ${c.name} from the election?`)) return;
  setCandidates(candidates.filter(x => x.id !== id));
  addLog(`Admin removed candidate: ${c.name}`);
  refreshAll();
  showToast(`${c.name} removed`);
}

// ===== LOGS =====
function renderLogs() {
  const logs = getLogs();
  const el = document.getElementById('logs-list');
  if (!logs.length) {
    el.innerHTML = '<p class="no-data">No logs yet</p>';
    return;
  }
  el.innerHTML = logs.map(l => `
    <div class="log-item">
      <span class="log-time">${l.time}</span>
      <span class="log-msg">${l.message}</span>
    </div>
  `).join('');
}

function clearLogs() {
  if (!confirm('Clear all audit logs?')) return;
  localStorage.setItem('vs_logs', JSON.stringify([]));
  renderLogs();
  showToast('Logs cleared');
}

// ===== SETTINGS =====
function loadSettings() {
  const s = getSettings();
  document.getElementById('election-title').value = s.title || '';
  document.getElementById('election-date').value = s.date || '';
  document.getElementById('voting-status').value = s.status || 'open';
}

function saveSettings() {
  const s = {
    title: document.getElementById('election-title').value,
    date: document.getElementById('election-date').value,
    status: document.getElementById('voting-status').value,
  };
  setSettings(s);
  addLog('Admin updated election settings');
  showToast('Settings saved');
}

function changePassword() {
  const np = document.getElementById('new-pass').value;
  const cp = document.getElementById('confirm-pass').value;
  if (!np) { showToast('Enter a new password', 'error'); return; }
  if (np !== cp) { showToast('Passwords do not match', 'error'); return; }
  ADMIN.password = np;
  showToast('Password updated (session only)');
}

function resetAllVotes() {
  if (!confirm('Reset ALL votes? This cannot be undone.')) return;
  const candidates = getCandidates().map(c => ({ ...c, votes: 0 }));
  const voters = getVoters().map(v => ({ ...v, voted: false, votedFor: null, voteTime: null }));
  setCandidates(candidates);
  setVoters(voters);
  addLog('Admin reset all votes');
  refreshAll();
  showToast('All votes have been reset', 'error');
}

// ===== SIDEBAR =====
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ===== TOAST =====
function showToast(msg, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast show ${type}`;
  setTimeout(() => toast.classList.remove('show'), 3000);
}

function logout() {
  sessionStorage.removeItem('vs_user');
  window.location.href = 'index.html';
}
