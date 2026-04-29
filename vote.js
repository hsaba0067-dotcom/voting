// ===== AUTH GUARD =====
let currentUser = null;
const userRaw = sessionStorage.getItem('vs_user');
if (!userRaw) {
  window.location.href = 'index.html';
} else {
  currentUser = JSON.parse(userRaw);
  if (currentUser.role === 'admin') window.location.href = 'admin.html';
}

document.getElementById('voter-name-nav').textContent = currentUser.name;
document.getElementById('voter-id-nav').textContent   = currentUser.username || currentUser.id;

let selectedCandidateId = null;

// ===== CHECK IF ALREADY VOTED =====
const voters    = getVoters();
const thisVoter = voters.find(v => v.id === currentUser.id);

if (thisVoter && thisVoter.voted) {
  showVotedScreen(thisVoter);
} else {
  renderCandidates();
  renderLiveSummary();
}

// ===== RENDER CANDIDATES =====
function renderCandidates() {
  const candidates = getCandidates();
  const total      = candidates.reduce((s, c) => s + c.votes, 0);
  const list       = document.getElementById('candidates-list');

  document.getElementById('total-votes-count').textContent = total;

  list.innerHTML = candidates.map(c => {
    const pct     = total > 0 ? Math.round((c.votes / total) * 100) : 0;
    const initials = c.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

    return `
      <div class="candidate-row" id="card-${c.id}" onclick="selectCandidate('${c.id}', this, '${c.color}')">

        <!-- Left: Avatar + ID badge -->
        <div class="cand-avatar-wrap">
          <div class="cand-avatar" style="background: ${c.color}22; border: 2px solid ${c.color}55;">
            <span class="cand-initials" style="color:${c.color}">${initials}</span>
            <span class="cand-emoji-badge">${c.emoji}</span>
          </div>
          <span class="cand-id-tag">${c.id}</span>
        </div>

        <!-- Middle: Info + progress -->
        <div class="cand-info">
          <div class="cand-top">
            <div>
              <h3 class="cand-name">${c.name}</h3>
              <span class="cand-party" style="color:${c.color}">${c.party}</span>
              <span class="cand-position">${c.position}</span>
            </div>
            <div class="cand-vote-count">
              <span class="vote-num">${c.votes}</span>
              <span class="vote-lbl">votes</span>
            </div>
          </div>
          <p class="cand-bio">${c.bio}</p>
          <div class="cand-progress-wrap">
            <div class="cand-progress-bar">
              <div class="cand-progress-fill" style="width:${pct}%; background:${c.color}"></div>
            </div>
            <span class="cand-pct" style="color:${c.color}">${pct}%</span>
          </div>
        </div>

        <!-- Right: Select radio -->
        <div class="cand-select">
          <div class="radio-ring" id="radio-${c.id}" style="border-color:${c.color}"></div>
        </div>

      </div>
    `;
  }).join('');
}

// ===== LIVE SUMMARY BAR =====
function renderLiveSummary() {
  const candidates = getCandidates();
  const total      = candidates.reduce((s, c) => s + c.votes, 0);
  const el         = document.getElementById('live-summary');

  if (total === 0) {
    el.innerHTML = `<div class="summary-empty"><i class="fas fa-chart-bar"></i> No votes cast yet — be the first!</div>`;
    return;
  }

  const sorted = [...candidates].sort((a, b) => b.votes - a.votes).slice(0, 5);
  el.innerHTML = `
    <div class="summary-title"><i class="fas fa-chart-bar"></i> Live Standing — ${total} total votes</div>
    <div class="summary-bars">
      ${sorted.map((c, i) => {
        const pct = Math.round((c.votes / total) * 100);
        return `
          <div class="summary-row">
            <span class="summary-rank">#${i + 1}</span>
            <span class="summary-name">${c.name}</span>
            <div class="summary-bar">
              <div class="summary-fill" style="width:${pct}%; background:${c.color}"></div>
            </div>
            <span class="summary-pct">${pct}%</span>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// ===== SELECT CANDIDATE =====
function selectCandidate(id, card, color) {
  // Deselect all
  document.querySelectorAll('.candidate-row').forEach(r => {
    r.classList.remove('selected');
    r.style.borderColor  = '';
    r.style.boxShadow    = '';
  });
  document.querySelectorAll('.radio-ring').forEach(r => {
    r.innerHTML = '';
    r.classList.remove('checked');
  });

  // Select this
  card.classList.add('selected');
  card.style.borderColor = color;
  card.style.boxShadow   = `0 0 0 2px ${color}55, 0 8px 30px ${color}22`;

  const radio = document.getElementById(`radio-${id}`);
  radio.innerHTML = `<i class="fas fa-check"></i>`;
  radio.classList.add('checked');
  radio.style.background   = color;
  radio.style.borderColor  = color;
  radio.style.color        = '#fff';

  selectedCandidateId = id;

  const candidates = getCandidates();
  const c = candidates.find(x => x.id === id);
  document.getElementById('selected-info').innerHTML = `
    <i class="fas fa-check-circle" style="color:${color}"></i>
    Selected: <strong>${c.name}</strong> &nbsp;·&nbsp; ${c.party} &nbsp;·&nbsp; <code>${c.id}</code>
  `;
  document.getElementById('submit-vote-btn').disabled = false;
}

// ===== SUBMIT =====
function submitVote() {
  if (!selectedCandidateId) return;
  const candidates = getCandidates();
  const c = candidates.find(x => x.id === selectedCandidateId);
  document.getElementById('modal-candidate-name').innerHTML = `
    <span style="font-size:1.5rem">${c.emoji}</span>
    <strong>${c.name}</strong><br>
    <small style="color:var(--muted)">${c.id} &nbsp;·&nbsp; ${c.party}</small>
  `;
  document.getElementById('confirm-modal').classList.add('show');
}

function closeModal() {
  document.getElementById('confirm-modal').classList.remove('show');
}

function confirmVote() {
  closeModal();

  const candidates = getCandidates();
  const cIdx = candidates.findIndex(c => c.id === selectedCandidateId);
  candidates[cIdx].votes += 1;
  setCandidates(candidates);

  const voters = getVoters();
  const vIdx   = voters.findIndex(v => v.id === currentUser.id);
  voters[vIdx].voted    = true;
  voters[vIdx].votedFor = selectedCandidateId;
  voters[vIdx].voteTime = new Date().toLocaleString();
  setVoters(voters);

  addLog(`${currentUser.name} (${currentUser.id}) voted for ${candidates[cIdx].name}`);

  showVotedScreen(voters[vIdx]);
}

// ===== VOTED SCREEN =====
function showVotedScreen(voter) {
  document.getElementById('voting-screen').style.display = 'none';
  document.getElementById('voted-screen').style.display  = 'flex';

  const candidates = getCandidates();
  const votedFor   = candidates.find(c => c.id === voter.votedFor);

  // Receipt
  document.getElementById('voted-receipt').innerHTML = `
    <div class="receipt-item"><i class="fas fa-user-tie" style="color:${votedFor ? votedFor.color : 'var(--primary)'}"></i>
      <strong>${votedFor ? votedFor.name : 'Unknown'}</strong></div>
    <div class="receipt-item"><i class="fas fa-id-badge"></i> Candidate ID: <strong>${votedFor ? votedFor.id : '—'}</strong></div>
    <div class="receipt-item"><i class="fas fa-flag"></i> Party: ${votedFor ? votedFor.party : '—'}</div>
    <div class="receipt-item"><i class="fas fa-clock"></i> ${voter.voteTime}</div>
    <div class="receipt-item"><i class="fas fa-id-card"></i> Your Voter ID: ${currentUser.id}</div>
  `;

  // Post-vote live results
  const total  = candidates.reduce((s, c) => s + c.votes, 0);
  const sorted = [...candidates].sort((a, b) => b.votes - a.votes);

  document.getElementById('post-vote-results').innerHTML = `
    <div class="post-results-title"><i class="fas fa-chart-bar"></i> Current Results (${total} votes)</div>
    ${sorted.map((c, i) => {
      const pct       = total > 0 ? Math.round((c.votes / total) * 100) : 0;
      const isVotedFor = c.id === voter.votedFor;
      return `
        <div class="post-result-row ${isVotedFor ? 'my-vote' : ''}">
          <span class="pr-rank">${i + 1}</span>
          <span class="pr-emoji">${c.emoji}</span>
          <div class="pr-info">
            <div class="pr-name">${c.name} ${isVotedFor ? '<span class="my-vote-tag">Your Vote</span>' : ''}</div>
            <div class="pr-bar-wrap">
              <div class="pr-bar">
                <div class="pr-fill" style="width:${pct}%; background:${c.color}"></div>
              </div>
              <span class="pr-pct">${pct}%</span>
            </div>
          </div>
          <span class="pr-votes">${c.votes}</span>
        </div>
      `;
    }).join('')}
  `;
}

function logout() {
  sessionStorage.removeItem('vs_user');
  window.location.href = 'index.html';
}
