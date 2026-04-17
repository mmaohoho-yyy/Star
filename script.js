/**
 * 个人知识库 - 交互逻辑
 * 实现搜索、筛选、备注编辑、近期访问等功能
 */

// 全局状态
let appData = {
  knowledge: [],
  inspiration: [],
  works: [],
  videos: [],
  profile: { name: '小明', logo: '📚' },
  recentLinks: []
};

let currentTab = 'knowledge';
let currentSubcategory = '全部';
let editingCard = null;
let unlockedItems = new Set(); // 已解锁的条目ID
let currentProtectedItem = null; // 当前正在解锁的条目ID

// 子分类配置
const subcategoryConfig = {
  knowledge: ['全部', '微信收藏', '视频', '知识文章', '书籍'],
  inspiration: ['全部', '创意想法', '待尝试', '触动图片'],
  works: ['全部']
};

// 标签颜色配置
const tagColors = ['teal', 'pink', 'purple', 'orange', 'blue'];
let colorIndex = 0;

/**
 * 获取标签颜色类
 */
function getTagColorClass() {
  const color = tagColors[colorIndex % tagColors.length];
  colorIndex++;
  return `card__tag--${color}`;
}

/**
 * 加载数据
 */
async function loadData() {
  try {
    // 优先使用内嵌数据
    if (typeof INITIAL_DATA !== 'undefined') {
      appData = { ...appData, ...INITIAL_DATA };
      loadFromLocalStorage();
      initPage();
      return;
    }
    
    // 否则尝试从 data.json 加载
    const response = await fetch('./data.json');
    const data = await response.json();
    appData = { ...appData, ...data };
    loadFromLocalStorage();
    initPage();
  } catch (error) {
    console.error('加载数据失败:', error);
    showError('加载数据失败，请刷新页面重试');
  }
}

/**
 * 从 localStorage 加载备注和近期访问
 */
function loadFromLocalStorage() {
  const savedNotes = localStorage.getItem('knowledge_notes');
  if (savedNotes) {
    const notes = JSON.parse(savedNotes);
    appData.knowledge.forEach(item => {
      if (notes[item.id]) {
        item.note = notes[item.id];
      }
    });
  }
  
  const savedRecent = localStorage.getItem('recent_links');
  if (savedRecent) {
    appData.recentLinks = JSON.parse(savedRecent);
  }
}

/**
 * 初始化页面
 */
function initPage() {
  // 设置 Logo 和标题
  document.getElementById('logoIcon').textContent = appData.profile.logo;
  document.getElementById('logoText').textContent = appData.profile.name;
  
  // 绑定事件
  bindEvents();
  
  // 渲染初始内容
  renderSubcategoryFilter();
  renderContent();
  renderVideos();
  updateRecentLinksPanel();
  
  // 初始显示侧边栏（因为默认是知识库 Tab）
  handleTabSwitch(currentTab);
}

/**
 * 绑定事件
 */
function bindEvents() {
  // Tab 切换
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });
  
  // 搜索输入
  const searchInput = document.getElementById('searchInput');
  searchInput.addEventListener('input', debounce(handleSearch, 300));
  
  // 漂浮图标展开
  const trigger = document.getElementById('floatingTrigger');
  const panel = document.getElementById('recentLinksPanel');
  trigger.addEventListener('click', toggleRecentPanel);
  
  // 点击外部关闭面板
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.floating-icons')) {
      panel.classList.remove('floating-icons__panel--open');
    }
  });
  
  // 模态框关闭
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalCancel').addEventListener('click', closeModal);
  document.getElementById('noteModal').addEventListener('click', (e) => {
    if (e.target.id === 'noteModal') closeModal();
  });
  
  // 保存备注
  document.getElementById('noteForm').addEventListener('submit', saveNote);
  
  // 密码模态框事件
  document.getElementById('passwordForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const password = document.getElementById('passwordInput').value;
    
    if (verifyPassword(currentProtectedItem, password)) {
      unlockedItems.add(currentProtectedItem);
      document.getElementById('passwordModal').classList.remove('modal--active');
      showProtectedContent(currentProtectedItem);
      renderContent();
    } else {
      document.getElementById('passwordError').textContent = '密码错误，请重试';
    }
  });
  
  // 关闭密码模态框
  document.getElementById('passwordModalClose').addEventListener('click', () => {
    document.getElementById('passwordModal').classList.remove('modal--active');
  });
  
  document.getElementById('passwordCancel').addEventListener('click', () => {
    document.getElementById('passwordModal').classList.remove('modal--active');
  });
  
  // 点击外部关闭密码模态框
  document.getElementById('passwordModal').addEventListener('click', (e) => {
    if (e.target.id === 'passwordModal') {
      document.getElementById('passwordModal').classList.remove('modal--active');
    }
  });
  
  // 关闭内容模态框
  document.getElementById('protectedContentClose').addEventListener('click', () => {
    document.getElementById('protectedContentModal').classList.remove('modal--active');
  });
  
  // 点击外部关闭内容模态框
  document.getElementById('protectedContentModal').addEventListener('click', (e) => {
    if (e.target.id === 'protectedContentModal') {
      document.getElementById('protectedContentModal').classList.remove('modal--active');
    }
  });
}

/**
 * Tab 切换
 */
function switchTab(tab) {
  currentTab = tab;
  currentSubcategory = '全部';
  
  // 更新 Tab 样式
  document.querySelectorAll('.nav-tab').forEach(t => {
    t.classList.toggle('nav-tab--active', t.dataset.tab === tab);
  });
  
  // 渲染子分类筛选
  renderSubcategoryFilter();
  
  // 渲染内容
  renderContent();
  
  // 控制侧边栏显示
  handleTabSwitch(tab);
}

/**
 * Tab 切换时控制侧边栏显示
 */
function handleTabSwitch(tabName) {
  const sidebar = document.getElementById('sidebar');
  
  // 只有在知识库 Tab 时显示侧边栏
  if (tabName === 'knowledge' && sidebar) {
    sidebar.classList.add('sidebar--visible');
  } else if (sidebar) {
    sidebar.classList.remove('sidebar--visible');
  }
}

/**
 * 渲染子分类筛选
 */
function renderSubcategoryFilter() {
  const container = document.getElementById('subcategoryFilter');
  const categories = subcategoryConfig[currentTab] || ['全部'];
  
  container.innerHTML = categories.map(cat => `
    <button class="subcategory-btn ${cat === currentSubcategory ? 'subcategory-btn--active' : ''}" 
            data-category="${cat}">
      ${cat}
    </button>
  `).join('');
  
  // 绑定点击事件
  container.querySelectorAll('.subcategory-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentSubcategory = btn.dataset.category;
      container.querySelectorAll('.subcategory-btn').forEach(b => {
        b.classList.toggle('subcategory-btn--active', b === btn);
      });
      renderContent();
    });
  });
}

/**
 * 渲染内容
 */
function renderContent() {
  const container = document.getElementById('contentGrid');
  const searchQuery = document.getElementById('searchInput').value.toLowerCase();
  
  let items = [];
  
  switch (currentTab) {
    case 'knowledge':
      items = appData.knowledge;
      break;
    case 'inspiration':
      items = appData.inspiration;
      break;
    case 'works':
      items = appData.works;
      break;
  }
  
  // 筛选
  items = items.filter(item => {
    const matchSubcategory = currentSubcategory === '全部' || item.category === currentSubcategory;
    const matchSearch = !searchQuery || 
      item.title.toLowerCase().includes(searchQuery) ||
      item.tags.some(tag => tag.toLowerCase().includes(searchQuery)) ||
      (item.note && item.note.toLowerCase().includes(searchQuery)) ||
      (item.content && item.content.toLowerCase().includes(searchQuery));
    return matchSubcategory && matchSearch;
  });
  
  // 渲染
  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">📭</div>
        <div class="empty-state__text">暂无内容</div>
      </div>
    `;
    return;
  }
  
  colorIndex = 0;
  container.innerHTML = items.map(item => renderCard(item)).join('');
  
  // 绑定卡片事件
  container.querySelectorAll('.card').forEach(card => {
    const id = parseInt(card.dataset.id);
    
    // 点击查看原文
    card.querySelector('.card__link')?.addEventListener('click', (e) => {
      e.stopPropagation();
      handleViewOriginal(id);
    });
    
    // 编辑备注
    card.querySelector('.card__edit-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      openEditModal(id);
    });
  });
}

/**
 * 渲染卡片
 */
function renderCard(item) {
  const isProtected = item.protected;
  const isUnlocked = unlockedItems.has(item.id);
  
  const actualTags = item.tags.map(tag => {
    colorIndex++;
    return `<span class="card__tag ${getTagColorClass()}">${tag}</span>`;
  }).join('');
  
  let noteHtml = '';
  if (item.note) {
    noteHtml = `<div class="card__note">${item.note}</div>`;
  }
  
  let contentHtml = '';
  if (item.content) {
    contentHtml = `<div class="card__content">${item.content}</div>`;
  }
  
  let descHtml = '';
  if (item.description) {
    descHtml = `<div class="card__description">${item.description}</div>`;
  }
  
  const editBtn = currentTab === 'knowledge' ? 
    `<button class="card__edit-btn">编辑备注</button>` : '';
  
  // 受保护卡片的特殊渲染
  if (isProtected && !isUnlocked) {
    return `
      <div class="card card--protected card--locked" data-id="${item.id}">
        <div class="card__lock-badge">🔒 加密</div>
        <div class="card__header">
          <h3 class="card__title">${item.title}</h3>
          <span class="card__date">${item.date}</span>
        </div>
        <div class="card__tags">
          <span class="card__tag">${item.category}</span>
          ${actualTags}
        </div>
        <p class="card__content" style="color: var(--text-light);">此内容需要密码解锁</p>
        <div class="card__lock-overlay">
          <button class="card__lock-btn" onclick="openPasswordModal(${item.id})">
            🔑 点击解锁
          </button>
        </div>
      </div>
    `;
  }
  
  // 已解锁的受保护卡片
  if (isProtected && isUnlocked) {
    return `
      <div class="card card--protected card--unlocked" data-id="${item.id}">
        <div class="card__unlocked-badge">🔓 已解锁</div>
        <div class="card__header">
          <h3 class="card__title">${item.title}</h3>
          <span class="card__date">${item.date}</span>
        </div>
        <div class="card__tags">
          <span class="card__tag">${item.category}</span>
          ${actualTags}
        </div>
        ${contentHtml}
        <div class="card__footer">
          ${item.link && item.link !== '#' ? `<a href="${item.link}" class="card__link" target="_blank" rel="noopener">查看原文 →</a>` : '<span></span>'}
          ${editBtn}
        </div>
      </div>
    `;
  }
  
  // 普通卡片
  return `
    <div class="card" data-id="${item.id}">
      <div class="card__header">
        <h3 class="card__title">${item.title}</h3>
        <span class="card__date">${item.date}</span>
      </div>
      <div class="card__tags">
        <span class="card__tag">${item.category}</span>
        ${actualTags}
      </div>
      ${noteHtml}
      ${contentHtml}
      ${descHtml}
      <div class="card__footer">
        ${item.link && item.link !== '#' ? `<a href="${item.link}" class="card__link" target="_blank" rel="noopener">查看原文 →</a>` : '<span></span>'}
        ${editBtn}
      </div>
    </div>
  `;
}

/**
 * 渲染视频区域
 */
function renderVideos() {
  const container = document.getElementById('videosScroll');
  
  container.innerHTML = appData.videos.map(video => `
    <div class="video-card" data-link="${video.link}">
      <div class="video-card__thumbnail">
        🎬
        <span class="video-card__duration">${video.duration}</span>
      </div>
      <div class="video-card__title">${video.title}</div>
    </div>
  `).join('');
  
  // 绑定点击事件
  container.querySelectorAll('.video-card').forEach(card => {
    card.addEventListener('click', () => {
      const link = card.dataset.link;
      if (link && link !== '#') {
        addToRecentLinks({ title: card.querySelector('.video-card__title').textContent, link });
        window.open(link, '_blank');
      }
    });
  });
}

/**
 * 处理搜索
 */
function handleSearch() {
  renderContent();
}

/**
 * 查看原文
 */
function handleViewOriginal(id) {
  const item = appData.knowledge.find(i => i.id === id);
  if (item && item.link) {
    addToRecentLinks({ title: item.title, link: item.link });
    window.open(item.link, '_blank');
  }
}

/**
 * 添加到近期访问
 */
function addToRecentLinks(entry) {
  // 去重
  appData.recentLinks = appData.recentLinks.filter(r => r.link !== entry.link);
  // 添加到开头
  appData.recentLinks.unshift(entry);
  // 只保留最近10条
  appData.recentLinks = appData.recentLinks.slice(0, 10);
  
  // 保存到 localStorage
  localStorage.setItem('recent_links', JSON.stringify(appData.recentLinks));
  
  updateRecentLinksPanel();
}

/**
 * 更新近期访问面板
 */
function updateRecentLinksPanel() {
  const list = document.getElementById('recentLinksList');
  
  if (appData.recentLinks.length === 0) {
    list.innerHTML = '<div class="floating-icons__empty">暂无访问记录</div>';
    return;
  }
  
  list.innerHTML = appData.recentLinks.map(item => `
    <li class="floating-icons__item">
      <a href="${item.link}" class="floating-icons__item-link" target="_blank" rel="noopener">
        <span class="floating-icons__item-icon">📄</span>
        <span class="floating-icons__item-text">${item.title}</span>
      </a>
    </li>
  `).join('');
}

/**
 * 展开/收起近期访问面板
 */
function toggleRecentPanel(e) {
  e.stopPropagation();
  const panel = document.getElementById('recentLinksPanel');
  panel.classList.toggle('floating-icons__panel--open');
}

/**
 * 打开编辑模态框
 */
function openEditModal(id) {
  editingCard = appData.knowledge.find(i => i.id === id);
  if (!editingCard) return;
  
  document.getElementById('noteModal').classList.add('modal--open');
  document.getElementById('noteInput').value = editingCard.note || '';
}

/**
 * 关闭模态框
 */
function closeModal() {
  document.getElementById('noteModal').classList.remove('modal--open');
  editingCard = null;
}

/**
 * 保存备注
 */
function saveNote(e) {
  e.preventDefault();
  
  if (!editingCard) return;
  
  const note = document.getElementById('noteInput').value.trim();
  editingCard.note = note;
  
  // 保存到 localStorage
  const notes = JSON.parse(localStorage.getItem('knowledge_notes') || '{}');
  notes[editingCard.id] = note;
  localStorage.setItem('knowledge_notes', JSON.stringify(notes));
  
  closeModal();
  renderContent();
}

/**
 * 打开密码输入框
 */
function openPasswordModal(itemId) {
  currentProtectedItem = itemId;
  document.getElementById('passwordModal').classList.add('modal--active');
  document.getElementById('passwordInput').value = '';
  document.getElementById('passwordError').textContent = '';
  document.getElementById('passwordInput').focus();
}

/**
 * 查找条目
 */
function findItem(itemId) {
  for (const type of ['knowledge', 'inspiration', 'works']) {
    const item = appData[type].find(i => i.id === itemId);
    if (item) return item;
  }
  return null;
}

/**
 * 验证密码
 */
function verifyPassword(itemId, password) {
  const item = findItem(itemId);
  if (!item || !item.protected) return false;
  
  // 简单密码验证
  return item.password === password;
}

/**
 * 显示受保护内容
 */
function showProtectedContent(itemId) {
  const item = findItem(itemId);
  if (!item) return;
  
  document.getElementById('protectedTitle').textContent = item.title;
  document.getElementById('protectedContent').textContent = item.content || item.note || '暂无详细内容';
  
  const linkEl = document.getElementById('protectedLink');
  if (item.link && item.link !== '#') {
    linkEl.href = item.link;
    linkEl.style.display = 'inline-flex';
  } else {
    linkEl.style.display = 'none';
  }
  
  document.getElementById('protectedContentModal').classList.add('modal--active');
}

/**
 * 防抖函数
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * 显示错误
 */
function showError(message) {
  const container = document.getElementById('contentGrid');
  container.innerHTML = `
    <div class="empty-state">
      <div class="empty-state__icon">⚠️</div>
      <div class="empty-state__text">${message}</div>
    </div>
  `;
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', loadData);
