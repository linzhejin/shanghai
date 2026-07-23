/**
 * 个性化动态网页地图 — 热身实验 JS
 * 功能：表格行点击 → 展开/折叠照片卡片
 *
 * 核心思路：
 *   1. 页面加载时读取 data/sites.json
 *   2. 监听 .site-row 的点击事件
 *   3. 点击 → 查询对应数据 → 动态生成卡片 HTML → 插入 .card-container
 *   4. 再次点击 → 折叠卡片
 */

(async function () {
  'use strict';

  // ── 1. 加载站点数据 ──
  let sitesData = [];
  try {
    const resp = await fetch('data/sites.json');
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    sitesData = await resp.json();
  } catch (err) {
    console.error('加载 sites.json 失败:', err.message);
    return;
  }

  // 建立 id → 数据的索引（查询快，不用每次都遍历数组）
  const siteMap = {};
  sitesData.forEach(s => { siteMap[s.id] = s; });

  // ── 2. 给所有 .site-row 绑定点击事件 ──
  const rows = document.querySelectorAll('.site-row');
  if (!rows.length) return;

  rows.forEach(row => {
    row.addEventListener('click', function () {
      const siteId = this.dataset.site;
      toggleRow(this, siteId);
    });
  });

  // ── 3. 展开/折叠切换 ──
  function toggleRow(row, siteId) {
    const isExpanded = row.classList.contains('expanded');
    const section = row.closest('.site-section');

    if (isExpanded) {
      // 折叠
      row.classList.remove('expanded');
      row.querySelector('.cell-action').innerHTML = '<span class="toggle-icon">+</span> 展开';
      removeCard(section, siteId);
    } else {
      // 展开
      row.classList.add('expanded');
      row.querySelector('.cell-action').innerHTML = '<span class="toggle-icon">+</span> 折叠';
      buildCard(section, siteId);
    }
  }

  // ── 4. 动态生成卡片 ──
  function buildCard(section, siteId) {
    const site = siteMap[siteId];
    if (!site) return;

    // 找到或创建卡片容器
    let container = section.querySelector('.card-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'card-container';
      section.appendChild(container);
    }

    // 生成卡片 HTML
    const photosHTML = site.images.map(img =>
      `<img class="card-photo" src="${img}" alt="${site.name}" loading="lazy" onclick="window.open('${img}')">`
    ).join('');

    const cardHTML = `
      <div class="site-card" id="card-${site.id}" data-coords="${site.lat}, ${site.lng}">
        <div class="card-header">
          ${photosHTML}
        </div>
        <div class="card-info">
          <h4>${site.name}</h4>
          <p class="meta">
            ${site.address} &nbsp;|&nbsp;
            ${site.date} &nbsp;|&nbsp;
            ${site.category}
          </p>
        </div>
        <div class="card-desc">${site.description}</div>
        <a class="card-link" href="https://uri.amap.com/marker?position=${site.lng},${site.lat}" target="_blank">
          在高德地图中查看 <span class="toggle-icon" style="border:none;">→</span>
        </a>
      </div>
    `;

    container.innerHTML = cardHTML;
    container.classList.add('visible');
  }

  // ── 5. 移除卡片 ──
  function removeCard(section, siteId) {
    const container = section.querySelector('.card-container');
    if (container) {
      container.classList.remove('visible');
      container.innerHTML = '';
    }
  }

})();
