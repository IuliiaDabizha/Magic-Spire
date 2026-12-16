import { auth, AVATAR_OPTIONS, NAME_MAX } from '../auth';
import { escapeHtml, showConfirmDialog } from './dialog';
import { engine } from './engine';

const headerBrandBtn = document.getElementById('header-brand-btn')!;
const headerPlayerAvatar = document.getElementById('header-player-avatar') as HTMLImageElement;
const headerPlayerName = document.getElementById('header-player-name')!;
const headerPlayerScore = document.getElementById('header-player-score')!;
const headerBtnAccount = document.getElementById('header-btn-account')!;
const headerBtnLeaderboard = document.getElementById('header-btn-leaderboard')!;
const headerBtnAuth = document.getElementById('header-btn-auth')!;
const menuUserDisplay = document.getElementById('menu-user-display')!;
const menuBtnSwitchUser = document.getElementById('menu-btn-switch-user')!;
const menuBtnScores = document.getElementById('menu-btn-scores')!;
const modalAuth = document.getElementById('modal-auth')!;
const modalAuthClose = document.getElementById('modal-auth-close')!;
const authModalTitle = document.getElementById('auth-modal-title')!;
const authModalContent = document.getElementById('auth-modal-content')!;
const authTabProfile = document.getElementById('auth-tab-profile')!;
const authTabSwitch = document.getElementById('auth-tab-switch')!;
const authTabLeaderboard = document.getElementById('auth-tab-leaderboard')!;

// Supplied by main, which owns the run and its save
let persistRun = () => {};
let abandonRun = () => {};
export function connectProfile(actions: { persistRun: () => void; abandonRun: () => void }) {
  ({ persistRun, abandonRun } = actions);
}

// --- Player Profile & Auth Modal Controller ---
let currentAuthTab: 'profile' | 'switch' | 'leaderboard' = 'profile';

export function syncHeaderProfile() {
  queueMicrotask(() => persistRun()); // the Continue button follows the profile
  const user = auth.getCurrentUser();
  if (headerPlayerAvatar) headerPlayerAvatar.src = user.avatar;
  if (headerPlayerName) headerPlayerName.innerText = user.username;
  if (headerPlayerScore) headerPlayerScore.innerHTML = `<img src="/icons/gold.png" class="mini-icon" alt="" /> Best: ${user.highScore}`;
  if (menuUserDisplay) menuUserDisplay.innerText = user.username;
  const menuAvatar = document.getElementById('menu-user-avatar') as HTMLImageElement;
  if (menuAvatar) menuAvatar.src = user.avatar;
}

function openAuthModal(tab: 'profile' | 'switch' | 'leaderboard' = 'profile') {
  currentAuthTab = tab;
  modalAuth.style.display = 'flex';
  renderAuthModalContent();
}

export function closeAuthModal() {
  modalAuth.style.display = 'none';
}

function renderAuthModalContent() {
  const user = auth.getCurrentUser();
  [authTabProfile, authTabSwitch, authTabLeaderboard].forEach(t => t.classList.remove('active'));

  if (currentAuthTab === 'profile') {
    authTabProfile.classList.add('active');
    authModalTitle.innerText = `${user.username}'s Career & Achievements`;

    const runsHtml = user.runHistory.length === 0
      ? '<p class="empty-hint">No past runs recorded yet. Ascend the Spire to forge your legend!</p>'
      : `
        <table class="runs-history-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Class</th>
              <th>Sanctum</th>
              <th>Outcome</th>
              <th>Deck</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            ${user.runHistory.map(r => `
              <tr class="${r.outcome.toLowerCase()}">
                <td>${r.timestamp.split(',')[0]}</td>
                <td>${r.heroClass}</td>
                <td>Sanctum ${r.floorReached}</td>
                <td><span class="outcome-pill ${r.outcome.toLowerCase()}">${r.outcome}</span></td>
                <td>${r.deckSize} cards</td>
                <td><strong>${r.score} pts</strong></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;

    authModalContent.innerHTML = `
      <div class="user-hero-card">
        <img src="${user.avatar}" alt="${escapeHtml(user.username)}" class="user-avatar-large" />
        <div class="user-identity">
          <h3>${escapeHtml(user.username)}</h3>
          <p class="joined-date">Initiated into the Order: ${user.joinedDate}</p>
          <button id="btn-edit-username" class="btn-text-link">Rename Mage</button>
        </div>
      </div>

      <div class="career-stats-grid">
        <div class="career-stat-card">
          <span class="stat-number">${user.highScore}</span>
          <span class="stat-title"><img src="/icons/node_boss.png" class="mini-icon" alt="" /> High Score</span>
        </div>
        <div class="career-stat-card">
          <span class="stat-number">Sanctum ${user.highestFloor}</span>
          <span class="stat-title"><img src="/icons/sword.png" class="mini-icon" alt="" /> Deepest Ascent</span>
        </div>
        <div class="career-stat-card">
          <span class="stat-number">${user.totalWins} / ${user.totalRuns}</span>
          <span class="stat-title"><img src="/icons/hp.png" class="mini-icon" alt="" /> Victories / Runs</span>
        </div>
        <div class="career-stat-card">
          <span class="stat-number">${user.totalBossesSlain}</span>
          <span class="stat-title"><img src="/icons/node_elite.png" class="mini-icon" alt="" /> Bosses Slain</span>
        </div>
      </div>

      <h4 class="section-title">Ascension Chronicle (Past Runs)</h4>
      ${runsHtml}
    `;

    document.getElementById('btn-edit-username')?.addEventListener('click', () => {
      showConfirmDialog({
        title: 'Rename Mage',
        message: 'Enter a new title for your current profile:',
        okLabel: 'Save Name',
        withInput: true,
        defaultValue: user.username,
        onConfirm: (newName) => {
          if (newName && newName.trim()) {
            try {
              auth.rename(newName);
              syncHeaderProfile();
              renderAuthModalContent();
            } catch (error) {
              // after this dialog has closed
              window.setTimeout(() => showConfirmDialog({ title: 'Name Unavailable', message: (error as Error).message, cancelLabel: null, onConfirm: () => {} }));
            }
          }
        }
      });
    });

  } else if (currentAuthTab === 'switch') {
    authTabSwitch.classList.add('active');
    authModalTitle.innerText = 'Switch Player or Create New Hero';

    const allUsers = auth.getHumanUsers();
    const switchListHtml = allUsers.map(u => `
      <div class="switch-user-card ${u.id === user.id ? 'active-user' : ''}" data-user-id="${u.id}">
        <img src="${u.avatar}" class="switch-avatar" alt="${escapeHtml(u.username)}" />
        <div class="switch-details">
          <strong>${escapeHtml(u.username)}</strong>
          <span>High Score: ${u.highScore} pts | Sanctum ${u.highestFloor} | Runs: ${u.totalRuns}</span>
        </div>
        ${u.id === user.id ? '<span class="active-badge">Active</span>' : '<button class="btn-sm btn-secondary-action">Select</button>'}
      </div>
    `).join('');

    authModalContent.innerHTML = `
      <div class="auth-create-section">
        <h4>Enlist New Mage</h4>
        <div class="form-row">
          <input type="text" id="new-user-name-input" placeholder="Enter Mage Name..." class="game-input" maxlength="${NAME_MAX}" />
        </div>
        <p class="input-label">Select Your Character Portrait:</p>
        <div class="avatar-select-grid">
          ${AVATAR_OPTIONS.map((opt, i) => `
            <div class="avatar-option ${i === 0 ? 'selected' : ''}" data-avatar-url="${opt.url}" title="${opt.name}">
              <img src="${opt.url}" alt="${opt.name}" />
            </div>
          `).join('')}
        </div>
        <button id="btn-create-account" class="btn-primary-action" style="margin-top: 12px;">
          Create &amp; Play
        </button>
      </div>

      <div class="saved-profiles-section">
        <h4>Saved Mages on this Device</h4>
        <div class="switch-users-grid">
          ${switchListHtml}
        </div>
      </div>
    `;

    let selectedAvatarUrl = AVATAR_OPTIONS[0].url;
    authModalContent.querySelectorAll('.avatar-option').forEach(el => {
      el.addEventListener('click', () => {
        authModalContent.querySelectorAll('.avatar-option').forEach(a => a.classList.remove('selected'));
        el.classList.add('selected');
        selectedAvatarUrl = el.getAttribute('data-avatar-url') || AVATAR_OPTIONS[0].url;
      });
    });

    document.getElementById('btn-create-account')?.addEventListener('click', () => {
      const input = document.getElementById('new-user-name-input') as HTMLInputElement;
      const val = input.value.trim();
      if (!val) {
        input.focus();
        input.style.borderColor = '#ef4444';
        return;
      }
      auth.register(val, selectedAvatarUrl);
      syncHeaderProfile();
      currentAuthTab = 'profile';
      renderAuthModalContent();
    });

    authModalContent.querySelectorAll('.switch-user-card').forEach(el => {
      el.addEventListener('click', () => {
        const uName = auth.getHumanUsers().find(u => u.id === el.getAttribute('data-user-id'))?.username;
        if (uName) {
          auth.login(uName);
          syncHeaderProfile();
          currentAuthTab = 'profile';
          renderAuthModalContent();
        }
      });
    });

  } else if (currentAuthTab === 'leaderboard') {
    authTabLeaderboard.classList.add('active');
    authModalTitle.innerText = 'Spire Hall of Fame & Legends';

    const leaderboard = auth.getLeaderboard();
    const userRankIndex = leaderboard.findIndex(u => u.id === user.id);
    const userRank = userRankIndex >= 0 ? userRankIndex + 1 : leaderboard.length;

    const top1 = leaderboard[0];
    const top2 = leaderboard[1];
    const top3 = leaderboard[2];

    const podiumHtml = `
      <div class="hof-podium-zone">
        ${top2 ? `
          <div class="hof-podium-card rank-2 ${top2.id === user.id ? 'is-me' : ''}">
            <div class="podium-crown silver">2ND PLACE</div>
            <div class="podium-avatar-frame silver">
              <img src="${top2.avatar}" class="podium-avatar" alt="" />
            </div>
            <h4 class="podium-name">${escapeHtml(top2.username)}</h4>
            <div class="podium-score">${top2.highScore} PTS</div>
            <span class="podium-subtitle">Sanctum ${top2.highestFloor} • ${top2.totalWins} Wins</span>
          </div>
        ` : ''}

        ${top1 ? `
          <div class="hof-podium-card rank-1 ${top1.id === user.id ? 'is-me' : ''}">
            <div class="podium-crown gold">1ST PLACE</div>
            <div class="podium-avatar-frame gold">
              <img src="${top1.avatar}" class="podium-avatar" alt="" />
            </div>
            <h4 class="podium-name">${escapeHtml(top1.username)}</h4>
            <div class="podium-score">${top1.highScore} PTS</div>
            <span class="podium-subtitle">Sanctum ${top1.highestFloor} • ${top1.totalWins} Wins</span>
          </div>
        ` : ''}

        ${top3 ? `
          <div class="hof-podium-card rank-3 ${top3.id === user.id ? 'is-me' : ''}">
            <div class="podium-crown bronze">3RD PLACE</div>
            <div class="podium-avatar-frame bronze">
              <img src="${top3.avatar}" class="podium-avatar" alt="" />
            </div>
            <h4 class="podium-name">${escapeHtml(top3.username)}</h4>
            <div class="podium-score">${top3.highScore} PTS</div>
            <span class="podium-subtitle">Sanctum ${top3.highestFloor} • ${top3.totalWins} Wins</span>
          </div>
        ` : ''}
      </div>
    `;

    const standingHtml = `
      <div class="hof-standing-banner">
        <div class="standing-tag">YOUR STANDING: <strong>#${userRank}</strong></div>
        <div class="standing-info">
          <img src="${user.avatar}" class="standing-avatar" alt="" />
          <span><strong>${escapeHtml(user.username)}</strong> — ${user.highScore} High Score • Sanctum ${user.highestFloor} • ${user.totalWins} Victories</span>
        </div>
      </div>
    `;

    const rowsHtml = leaderboard.map((u, idx) => {
      const isCurrent = u.id === user.id;
      let rankBadge = `<span class="rank-badge rank-other">#${idx + 1}</span>`;
      if (idx === 0) rankBadge = `<span class="rank-badge rank-1">1st</span>`;
      else if (idx === 1) rankBadge = `<span class="rank-badge rank-2">2nd</span>`;
      else if (idx === 2) rankBadge = `<span class="rank-badge rank-3">3rd</span>`;

      return `
        <tr class="${isCurrent ? 'current-player-row' : ''}">
          <td class="col-rank">${rankBadge}</td>
          <td class="col-player">
            <img src="${u.avatar}" class="leaderboard-avatar" alt="" />
            <span class="player-name">
              ${escapeHtml(u.username)}
              ${u.isLegend ? '<span class="legend-tag">LEGEND</span>' : (isCurrent ? '<span class="you-tag">YOU</span>' : '')}
            </span>
          </td>
          <td class="col-score"><strong>${u.highScore} pts</strong></td>
          <td class="col-sanctum">Sanctum ${u.highestFloor}</td>
          <td class="col-wins"><span class="badge-win">${u.totalWins} Wins</span></td>
          <td class="col-runs">${u.totalRuns} Runs</td>
        </tr>
      `;
    }).join('');

    authModalContent.innerHTML = `
      <div class="hof-container">
        ${podiumHtml}
        ${standingHtml}
        <div class="hof-table-wrap">
          <table class="leaderboard-table">
            <thead>
              <tr>
                <th class="col-rank">Rank</th>
                <th class="col-player">Mage</th>
                <th class="col-score">High Score</th>
                <th class="col-sanctum">Peak Floor</th>
                <th class="col-wins">Victories</th>
                <th class="col-runs">Total Runs</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }
}

authTabProfile.addEventListener('click', () => openAuthModal('profile'));
authTabSwitch.addEventListener('click', () => openAuthModal('switch'));
authTabLeaderboard.addEventListener('click', () => openAuthModal('leaderboard'));
modalAuthClose.addEventListener('click', closeAuthModal);

headerBtnAccount?.addEventListener('click', () => openAuthModal('profile'));
headerBtnLeaderboard?.addEventListener('click', () => openAuthModal('leaderboard'));
headerBtnAuth?.addEventListener('click', () => openAuthModal('switch'));
menuBtnSwitchUser?.addEventListener('click', () => openAuthModal('switch'));
menuBtnScores?.addEventListener('click', () => openAuthModal('leaderboard'));
headerBrandBtn?.addEventListener('click', () => {
  if (engine.currentScreen !== 'MAIN_MENU' && engine.currentScreen !== 'CLASS_SELECT') {
    showConfirmDialog({
      title: 'Return to Title Screen',
      message: 'Return to the main title? Current run progress will be abandoned.',
      okLabel: 'Abandon Run',
      onConfirm: () => abandonRun()
    });
  } else {
    engine.setScreen('MAIN_MENU');
  }
});

