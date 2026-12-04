/**
 * NSCA-CSCS Week 1-11 Slide Deck Controller & Slide-Aware Notebook System & RAG AI Assistant
 */

document.addEventListener('DOMContentLoaded', () => {
  const isZH = document.documentElement.lang.startsWith('zh');
  const slides = document.querySelectorAll('.slide');
  const totalSlides = slides.length;
  let currentSlideIndex = 0;

  // DOM elements
  const currentSlideEl = document.getElementById('current-slide');
  const totalSlidesEl = document.getElementById('total-slides');
  const progressBar = document.getElementById('progress-bar');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnOverview = document.getElementById('btn-overview');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const modalOverview = document.getElementById('modal-overview');
  const btnCloseModal = document.getElementById('btn-close-modal');
  const overviewGrid = document.getElementById('overview-grid');

  // Notebook DOM elements
  const btnNotes = document.getElementById('btn-notes');
  const noteDrawer = document.getElementById('note-drawer');
  const btnCloseDrawer = document.getElementById('btn-close-drawer');
  const noteTextarea = document.getElementById('note-textarea');
  const currentSlideBadge = document.getElementById('current-slide-badge');
  const btnQuickClip = document.getElementById('btn-quick-clip');
  const btnMasterNotebook = document.getElementById('btn-master-notebook');
  const modalNotebook = document.getElementById('modal-notebook');
  const btnCloseNotebookModal = document.getElementById('btn-close-notebook-modal');
  const masterNotebookList = document.getElementById('master-notebook-list');
  const notebookSearch = document.getElementById('notebook-search');
  const btnExportNotes = document.getElementById('btn-export-notes');
  const btnExportJson = document.getElementById('btn-export-json');
  const btnImportNotes = document.getElementById('btn-import-notes');
  const fileImportNotes = document.getElementById('file-import-notes');
  const saveStatusText = document.getElementById('save-status-text');

  // AI Chat Assistant DOM elements
  const btnAiChat = document.getElementById('btn-ai-chat');
  const aiChatDrawer = document.getElementById('ai-chat-drawer');
  const btnCloseAiDrawer = document.getElementById('btn-close-ai-drawer');
  const aiSlideContextBadge = document.getElementById('ai-slide-context-badge');
  const chatMessages = document.getElementById('chat-messages');
  const chatInput = document.getElementById('chat-input');
  const btnSendChat = document.getElementById('btn-send-chat');
  const quickPillBtns = document.querySelectorAll('.quick-pill-btn');

  // Dynamic RAG API Server URL Switcher (Local vs Cloud Render)
  const RAG_SERVER_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.protocol === 'file:')
    ? 'http://localhost:8000/api/chat'
    : 'https://nsca-cscs-source-2p01.onrender.com/api/chat';

  // Week Title Maps
  const weekTitles_en = {
    1: "Exercise Anatomy & Biomechanics",
    2: "Bioenergetics & Endocrine Responses",
    3: "Anaerobic & Aerobic Training Adaptations",
    4: "Populations, Psychology & Rehabilitation",
    5: "Sports Nutrition & Ergogenic Aids",
    6: "Athletic Testing & Evaluation",
    7: "Warm-Up, Flexibility & Technique",
    8: "Resistance & Aerobic Program Design",
    9: "Plyometrics, Speed & Agility",
    10: "Periodization & Recovery Strategies",
    11: "Facility Management & Legal Issues"
  };

  const weekTitles_zh = {
    1: "运动解剖与生物力学",
    2: "生理机制与能量系统训练",
    3: "抗阻与有氧训练的适应性",
    4: "评估原则与特殊人群应用",
    5: "运动营养与补给策略",
    6: "体能测试与项目选择",
    7: "抗阻与举重技术实践",
    8: "训练计划设计（抗阻＋有氧）",
    9: "快速伸缩复合训练与速度敏捷训练",
    10: "周期化训练策略",
    11: "场馆管理与法律责任"
  };

  // Detect current week from page title or url
  const pagePath = window.location.pathname;
  let currentWeekNum = 1;
  const match = pagePath.match(/week(\d+)_/);
  if (match) {
    currentWeekNum = parseInt(match[1], 10);
  }

  // Initialize Counter
  if (totalSlidesEl) totalSlidesEl.textContent = totalSlides;

  // ----------------------------------------------------
  // Slide Navigation Logic
  // ----------------------------------------------------
  function initOverviewModal() {
    if (!overviewGrid) return;
    overviewGrid.innerHTML = '';
    slides.forEach((slide, idx) => {
      const titleEl = slide.querySelector('.slide-title') || slide.querySelector('h1');
      const titleText = titleEl ? titleEl.textContent : `Slide ${idx + 1}`;
      
      const thumb = document.createElement('div');
      thumb.className = `thumb-card ${idx === currentSlideIndex ? 'active' : ''}`;
      thumb.innerHTML = `
        <div class="thumb-num">${isZH ? '幻灯片' : 'SLIDE'} ${idx + 1} / ${totalSlides}</div>
        <div class="thumb-title">${titleText}</div>
      `;
      thumb.addEventListener('click', () => {
        goToSlide(idx);
        closeOverviewModal();
      });
      overviewGrid.appendChild(thumb);
    });
  }

  function updateOverviewActiveState() {
    const thumbs = document.querySelectorAll('.thumb-card');
    thumbs.forEach((thumb, idx) => {
      if (idx === currentSlideIndex) {
        thumb.classList.add('active');
      } else {
        thumb.classList.remove('active');
      }
    });
  }

  function showOverviewModal() {
    if (modalOverview) {
      modalOverview.classList.add('active');
      updateOverviewActiveState();
    }
  }

  function closeOverviewModal() {
    if (modalOverview) {
      modalOverview.classList.remove('active');
    }
  }

  function goToSlide(index) {
    if (index < 0 || index >= totalSlides) return;
    
    slides[currentSlideIndex].classList.remove('active');
    currentSlideIndex = index;
    slides[currentSlideIndex].classList.add('active');

    // Update UI controls
    if (currentSlideEl) currentSlideEl.textContent = currentSlideIndex + 1;
    if (progressBar) {
      const percentage = ((currentSlideIndex + 1) / totalSlides) * 100;
      progressBar.style.width = `${percentage}%`;
    }

    if (btnPrev) btnPrev.disabled = currentSlideIndex === 0;
    if (btnNext) btnNext.disabled = currentSlideIndex === totalSlides - 1;

    updateOverviewActiveState();
    updateNoteForCurrentSlide();
    updateAiContextBadge();
  }

  function nextSlide() {
    if (currentSlideIndex < totalSlides - 1) {
      goToSlide(currentSlideIndex + 1);
    }
  }

  function prevSlide() {
    if (currentSlideIndex > 0) {
      goToSlide(currentSlideIndex - 1);
    }
  }

  // Button Listeners
  if (btnNext) btnNext.addEventListener('click', nextSlide);
  if (btnPrev) btnPrev.addEventListener('click', prevSlide);
  if (btnOverview) btnOverview.addEventListener('click', showOverviewModal);
  if (btnCloseModal) btnCloseModal.addEventListener('click', closeOverviewModal);

  // Keyboard Navigation
  document.addEventListener('keydown', (e) => {
    // Don't trigger if typing in an input/textarea
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

    switch (e.key) {
      case 'ArrowRight':
      case 'Space':
      case 'PageDown':
        e.preventDefault();
        nextSlide();
        break;
      case 'ArrowLeft':
      case 'PageUp':
        e.preventDefault();
        prevSlide();
        break;
      case 'Home':
        e.preventDefault();
        goToSlide(0);
        break;
      case 'End':
        e.preventDefault();
        goToSlide(totalSlides - 1);
        break;
      case 'o':
      case 'O':
        e.preventDefault();
        if (modalOverview && modalOverview.classList.contains('active')) {
          closeOverviewModal();
        } else {
          showOverviewModal();
        }
        break;
      case 'n':
      case 'N':
        e.preventDefault();
        toggleNoteDrawer();
        break;
      case 'a':
      case 'A':
        e.preventDefault();
        toggleAiChatDrawer();
        break;
      case 'Escape':
        closeOverviewModal();
        closeNoteDrawer();
        closeAiChatDrawer();
        closeMasterNotebookModal();
        break;
      case 'f':
      case 'F':
        toggleFullscreen();
        break;
    }
  });

  // Fullscreen Handler
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.warn(`Error enabling fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  }

  if (btnFullscreen) btnFullscreen.addEventListener('click', toggleFullscreen);

  // Touch Swipe Support
  let touchStartX = 0;
  let touchEndX = 0;
  document.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, false);
  document.addEventListener('touchend', (e) => { touchEndX = e.changedTouches[0].screenX; handleSwipe(); }, false);
  function handleSwipe() {
    const swipeThreshold = 50;
    if (touchEndX < touchStartX - swipeThreshold) nextSlide();
    if (touchEndX > touchStartX + swipeThreshold) prevSlide();
  }

  // Answer reveal listener for Practice Questions
  document.querySelectorAll('.reveal-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const qCard = btn.closest('.question-card');
      if (qCard) {
        const answerBox = qCard.querySelector('.answer-box');
        if (answerBox) {
          answerBox.classList.toggle('visible');
          const showing = answerBox.classList.contains('visible');
          btn.textContent = isZH ? (showing ? '隐藏解析' : '显示答案与解析')
            : (showing ? 'Hide Explanation' : 'Reveal Answer & Explanation');
        }
      }
    });
  });

  // ----------------------------------------------------
  // Slide-Aware Notebook System (localStorage & UI Drawer)
  // ----------------------------------------------------
  const NOTES_KEY = 'nsca_cscs_notes_v1';

  function getSavedNotes() {
    try {
      return JSON.parse(localStorage.getItem(NOTES_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function saveNotesToStorage(notes) {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch (e) {
      console.error('Error saving notes:', e);
    }
  }

  function getNoteKey(week, slideIdx) {
    return `w${week}_s${slideIdx + 1}`;
  }

  function updateNoteForCurrentSlide() {
    if (!noteTextarea) return;
    const noteKey = getNoteKey(currentWeekNum, currentSlideIndex);
    const notes = getSavedNotes();
    const currentSlideNote = notes[noteKey] ? notes[noteKey].content : '';
    
    noteTextarea.value = currentSlideNote;
    if (currentSlideBadge) {
      currentSlideBadge.textContent = isZH ? `第 ${currentWeekNum} 周 · 第 ${currentSlideIndex + 1} 页` : `Week ${currentWeekNum} • Slide ${currentSlideIndex + 1}`;
    }
    if (saveStatusText) saveStatusText.textContent = isZH ? '已自动保存' : 'Auto-saved';
  }

  let saveDebounceTimer = null;
  if (noteTextarea) {
    noteTextarea.addEventListener('input', () => {
      if (saveStatusText) saveStatusText.textContent = isZH ? '正在保存…' : 'Saving...';
      clearTimeout(saveDebounceTimer);
      saveDebounceTimer = setTimeout(() => {
        const notes = getSavedNotes();
        const noteKey = getNoteKey(currentWeekNum, currentSlideIndex);
        const currentSlide = slides[currentSlideIndex];
        const titleEl = currentSlide ? (currentSlide.querySelector('.slide-title') || currentSlide.querySelector('h1')) : null;
        const slideTitle = titleEl ? titleEl.textContent.trim() : `Slide ${currentSlideIndex + 1}`;

        notes[noteKey] = {
          week: currentWeekNum,
          slide: currentSlideIndex + 1,
          slideTitle: slideTitle,
          content: noteTextarea.value,
          updatedAt: new Date().toISOString()
        };
        saveNotesToStorage(notes);
        if (saveStatusText) saveStatusText.textContent = isZH ? '已自动保存' : 'Auto-saved';
      }, 500);
    });
  }

  function toggleNoteDrawer() {
    if (noteDrawer) {
      noteDrawer.classList.toggle('active');
      if (noteDrawer.classList.contains('active')) {
        closeAiChatDrawer();
        updateNoteForCurrentSlide();
        if (noteTextarea) noteTextarea.focus();
      }
    }
  }

  function closeNoteDrawer() {
    if (noteDrawer) noteDrawer.classList.remove('active');
  }

  if (btnNotes) btnNotes.addEventListener('click', toggleNoteDrawer);
  if (btnCloseDrawer) btnCloseDrawer.addEventListener('click', closeNoteDrawer);

  // Quick Clip Slide Text
  if (btnQuickClip) {
    btnQuickClip.addEventListener('click', () => {
      const activeSlide = slides[currentSlideIndex];
      if (!activeSlide) return;
      
      const cards = activeSlide.querySelectorAll('.card, .question-card, .highlight-box');
      let clippedText = '';
      cards.forEach(c => {
        const title = c.querySelector('.card-title, .question-text');
        if (title) clippedText += `📌 ${title.textContent.trim()}\n`;
        const items = c.querySelectorAll('li, p');
        items.forEach(it => {
          clippedText += `  - ${it.textContent.trim()}\n`;
        });
      });

      if (clippedText && noteTextarea) {
        noteTextarea.value += (noteTextarea.value ? '\n\n' : '') + `--- ${isZH ? '幻灯片摘录' : 'Clipped Content'} ---\n` + clippedText;
        noteTextarea.dispatchEvent(new Event('input'));
      }
    });
  }

  // Master Notebook Modal Viewer - Grouped By Week
  function renderMasterNotebook(searchFilter = '') {
    if (!masterNotebookList) return;
    masterNotebookList.innerHTML = '';
    const notes = getSavedNotes();
    const titlesMap = isZH ? weekTitles_zh : weekTitles_en;

    // Group valid notes by week
    const grouped = {};
    const keys = Object.keys(notes).sort((a, b) => notes[a].week - notes[b].week || notes[a].slide - notes[b].slide);

    let matchCount = 0;
    keys.forEach(k => {
      const n = notes[k];
      if (!n.content || !n.content.trim()) return;

      const weekTitle = titlesMap[n.week] || `Week ${n.week}`;
      const searchText = `Week ${n.week} Slide ${n.slide} ${n.slideTitle} ${weekTitle} ${n.content}`.toLowerCase();
      if (searchFilter && !searchText.includes(searchFilter.toLowerCase())) return;

      if (!grouped[n.week]) {
        grouped[n.week] = [];
      }
      grouped[n.week].push(n);
      matchCount++;
    });

    if (matchCount === 0) {
      const emptyMsg = isZH ? 
        '目前尚无符合关键词的笔记。<br>可以在任意幻灯片按下 <strong>\'N\'</strong> 键记录个人笔记与重点！' :
        'No notes found matching your search.<br>Press <strong>\'N\'</strong> on any slide to add personal study notes!';
      masterNotebookList.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 40px 20px; line-height: 1.6;">${emptyMsg}</div>`;
      return;
    }

    const weekNums = Object.keys(grouped).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
    weekNums.forEach(wNum => {
      const weekNotes = grouped[wNum];
      const weekTitle = titlesMap[wNum] || `Week ${wNum}`;
      
      const groupEl = document.createElement('div');
      groupEl.className = 'week-note-group';
      
      let groupHeaderHTML = `
        <div class="week-note-group-header">
          <div class="week-note-group-title">
            📅 ${isZH ? `第 ${wNum} 周` : `Week ${wNum}`}: ${weekTitle}
          </div>
          <div class="week-note-count">${weekNotes.length} ${isZH ? '则笔记' : 'notes'}</div>
        </div>
      `;

      let notesHTML = '';
      weekNotes.forEach(n => {
        const formattedDate = new Date(n.updatedAt).toLocaleString();
        notesHTML += `
          <div class="note-card-item">
            <div class="note-card-header">
              <div class="note-card-title">${isZH ? `幻灯片 ${n.slide}` : `Slide ${n.slide}`}: ${n.slideTitle}</div>
              <div class="note-card-time">${formattedDate}</div>
            </div>
            <div class="note-card-content">${n.content}</div>
          </div>
        `;
      });

      groupEl.innerHTML = groupHeaderHTML + `<div style="display: flex; flex-direction: column; gap: 10px;">${notesHTML}</div>`;
      masterNotebookList.appendChild(groupEl);
    });
  }

  function showMasterNotebookModal() {
    if (modalNotebook) {
      modalNotebook.classList.add('active');
      renderMasterNotebook();
    }
  }

  function closeMasterNotebookModal() {
    if (modalNotebook) modalNotebook.classList.remove('active');
  }

  if (btnMasterNotebook) btnMasterNotebook.addEventListener('click', showMasterNotebookModal);
  if (btnCloseNotebookModal) btnCloseNotebookModal.addEventListener('click', closeMasterNotebookModal);
  if (notebookSearch) {
    notebookSearch.addEventListener('input', (e) => {
      renderMasterNotebook(e.target.value);
    });
  }

  // Export Notes to Markdown
  if (btnExportNotes) {
    btnExportNotes.addEventListener('click', () => {
      const notes = getSavedNotes();
      const titlesMap = isZH ? weekTitles_zh : weekTitles_en;

      let mdContent = `# ${isZH ? 'NSCA-CSCS 个人学习笔记' : 'NSCA-CSCS Personal Study Notes'}\n\n${isZH ? '导出时间' : 'Generated on'}: ${new Date().toLocaleString()}\n\n---\n\n`;
      const keys = Object.keys(notes).sort((a, b) => notes[a].week - notes[b].week || notes[a].slide - notes[b].slide);
      
      let count = 0;
      let lastWeek = null;
      keys.forEach(k => {
        const n = notes[k];
        if (n.content && n.content.trim()) {
          count++;
          if (lastWeek !== n.week) {
            lastWeek = n.week;
            const weekTitle = titlesMap[n.week] || `Week ${n.week}`;
            mdContent += `\n# ${isZH ? `第 ${n.week} 周` : `Week ${n.week}`}: ${weekTitle}\n\n`;
          }
          mdContent += `## ${isZH ? `第 ${n.slide} 页` : `Slide ${n.slide}`}: ${n.slideTitle}\n*${isZH ? '最后更新' : 'Last updated'}: ${new Date(n.updatedAt).toLocaleString()}*\n\n${n.content}\n\n---\n\n`;
        }
      });

      if (count === 0) {
        alert(isZH ? '没有可导出的笔记。' : 'No notes available to export.');
        return;
      }

      const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nsca_cscs_notes_${new Date().toISOString().slice(0, 10)}.md`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // Export Notes to JSON
  if (btnExportJson) {
    btnExportJson.addEventListener('click', () => {
      const notes = getSavedNotes();
      const keys = Object.keys(notes).filter(k => notes[k].content && notes[k].content.trim());
      if (keys.length === 0) {
        alert(isZH ? '没有可导出的笔记。' : 'No notes available to export.');
        return;
      }

      const jsonString = JSON.stringify(notes, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nsca_cscs_backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // Import Notes from JSON
  if (btnImportNotes && fileImportNotes) {
    btnImportNotes.addEventListener('click', () => fileImportNotes.click());
    fileImportNotes.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const imported = JSON.parse(event.target.result);
          if (imported && typeof imported === 'object') {
            const current = getSavedNotes();
            const merged = { ...current, ...imported };
            saveNotesToStorage(merged);
            alert(isZH ? '笔记导入成功。' : 'Notes imported successfully!');
            updateNoteForCurrentSlide();
            renderMasterNotebook();
          } else {
            alert(isZH ? 'JSON 文件结构无效。' : 'Invalid JSON file structure.');
          }
        } catch (err) {
          alert(isZH ? '无法解析 JSON 文件。' : 'Failed to parse JSON file.');
        }
      };
      reader.readAsText(file);
    });
  }

  // ----------------------------------------------------
  // RAG AI Assistant Chat Controller & Markdown HTML Parser
  // ----------------------------------------------------

  function parseMarkdownTables(text) {
    const tableRegex = /((?:\|[^\n]+\|\r?\n)+)/g;
    
    return text.replace(tableRegex, (match) => {
      const lines = match.trim().split('\n').map(l => l.trim()).filter(l => l.length > 0);
      if (lines.length < 2) return match;

      let html = '<div class="table-container" style="margin: 14px 0;"><table class="slide-table">';
      
      lines.forEach((line, index) => {
        if (/^\|?\s*:?-+:?\s*(\||\s*:?-+:?\s*)+$/g.test(line)) {
          return;
        }

        const cells = line.split('|').map(c => c.trim());
        if (cells[0] === '') cells.shift();
        if (cells[cells.length - 1] === '') cells.pop();

        if (index === 0) {
          html += '<thead><tr>';
          cells.forEach(cell => {
            html += `<th>${cell}</th>`;
          });
          html += '</tr></thead><tbody>';
        } else {
          html += '<tr>';
          cells.forEach(cell => {
            html += `<td>${cell}</td>`;
          });
          html += '</tr>';
        }
      });

      html += '</tbody></table></div>';
      return html;
    });
  }

  function parseMarkdownToHTML(text) {
    if (!text) return '';

    // First, convert any markdown tables into HTML slide-tables
    let parsed = parseMarkdownTables(text);

    parsed = parsed
      // Clean thinking tags if any
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      // Headers
      .replace(/^### (.*$)/gim, '<h4 style="color: var(--accent-cyan); margin: 12px 0 6px 0; font-weight: 700;">$1</h4>')
      .replace(/^## (.*$)/gim, '<h3 style="color: var(--accent-cyan); margin: 14px 0 8px 0; font-weight: 700; font-size: 1.05rem;">$1</h3>')
      .replace(/^# (.*$)/gim, '<h2 style="color: var(--accent-cyan); margin: 16px 0 10px 0; font-weight: 800; font-size: 1.15rem;">$1</h2>')
      
      // Bold & Italic
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code style="background: rgba(255,255,255,0.1); padding: 2px 6px; border-radius: 4px; font-family: var(--font-mono); color: var(--accent-cyan);">$1</code>')
      
      // Bullet lists
      .replace(/^\s*[-•*]\s+(.*$)/gim, '<li style="margin-bottom: 4px;">$1</li>')
      
      // Numbered lists
      .replace(/^\s*\d+\.\s+(.*$)/gim, '<li style="margin-bottom: 4px;">$1</li>');

    // Wrap consecutive <li> into <ul>
    parsed = parsed.replace(/(<li.*<\/li>\n?)+/g, match => `<ul style="padding-left: 18px; margin: 8px 0; line-height: 1.6;">${match}</ul>`);

    // Paragraph breaks (ignoring inside table divs)
    parsed = parsed.replace(/\n\n/g, '<br><br>').replace(/\n/g, '<br>');

    return parsed;
  }

  function updateAiContextBadge() {
    if (!aiSlideContextBadge) return;
    const currentSlide = slides[currentSlideIndex];
    const titleEl = currentSlide ? (currentSlide.querySelector('.slide-title') || currentSlide.querySelector('h1')) : null;
    const slideTitle = titleEl ? titleEl.textContent.trim() : `Slide ${currentSlideIndex + 1}`;
    aiSlideContextBadge.textContent = isZH ? `第 ${currentWeekNum} 周 · 第 ${currentSlideIndex + 1} 页：${slideTitle}` : `Week ${currentWeekNum} • Slide ${currentSlideIndex + 1}: ${slideTitle.slice(0, 18)}...`;
  }

  function toggleAiChatDrawer() {
    if (aiChatDrawer) {
      aiChatDrawer.classList.toggle('active');
      if (aiChatDrawer.classList.contains('active')) {
        closeNoteDrawer();
        updateAiContextBadge();
        if (chatInput) chatInput.focus();
      }
    }
  }

  function closeAiChatDrawer() {
    if (aiChatDrawer) aiChatDrawer.classList.remove('active');
  }

  if (btnAiChat) btnAiChat.addEventListener('click', toggleAiChatDrawer);
  if (btnCloseAiDrawer) btnCloseAiDrawer.addEventListener('click', closeAiChatDrawer);

  function appendChatMessage(sender, text, citations = []) {
    if (!chatMessages) return;
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender}`;
    
    let htmlContent = sender === 'user' ? text.replace(/\n/g, '<br>') : parseMarkdownToHTML(text);

    if (citations && citations.length > 0) {
      citations.forEach(c => {
        htmlContent += `
          <div class="citation-card">
            <div class="citation-header">📖 ${isZH ? `NSCA 第 ${c.chapter} 章 · 第 ${c.page} 页` : `NSCA Ch ${c.chapter} • Page ${c.page}`} (${c.chapterTitle})</div>
            <div>${c.snippet}</div>
          </div>
        `;
      });
    }

    bubble.innerHTML = htmlContent;

    // KaTeX Auto Render on AI response
    if (window.renderMathInElement) {
      try {
        window.renderMathInElement(bubble, {
          delimiters: [
            {left: '$$', right: '$$', display: true},
            {left: '\\[', right: '\\]', display: true},
            {left: '\\(', right: '\\)', display: false},
            {left: '$', right: '$', display: false}
          ],
          throwOnError: false
        });
      } catch (err) {
        console.warn('KaTeX render warning in chat:', err);
      }
    }

    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  async function handleSendChatMessage(customQuery = null) {
    const query = customQuery || (chatInput ? chatInput.value.trim() : '');
    if (!query) return;

    if (!customQuery && chatInput) chatInput.value = '';
    appendChatMessage('user', query);

    // Show typing indicator
    const typingBubble = document.createElement('div');
    typingBubble.className = 'chat-bubble ai';
    typingBubble.textContent = isZH ? '正在检索 NSCA 第 5 版教材…' : 'Thinking & searching NSCA 5th Edition...';
    chatMessages.appendChild(typingBubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    const currentSlide = slides[currentSlideIndex];
    const titleEl = currentSlide ? (currentSlide.querySelector('.slide-title') || currentSlide.querySelector('h1')) : null;
    const slideTitle = titleEl ? titleEl.textContent.trim() : `Slide ${currentSlideIndex + 1}`;

    try {
      const resp = await fetch(RAG_SERVER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          week: currentWeekNum,
          slide: currentSlideIndex + 1,
          slideTitle: slideTitle,
          locale: document.documentElement.lang
        })
      });

      if (!resp.ok) throw new Error('RAG server returned error status.');
      const data = await resp.json();

      chatMessages.removeChild(typingBubble);
      appendChatMessage('ai', data.answer, data.citations);
    } catch (err) {
      chatMessages.removeChild(typingBubble);
      const fallbackMsg = isZH ?
        "**暂时无法连接教材检索服务。** 当前页面未执行教材检索。若在本地运行，请启动 `slide/rag_server.py` 后重试。" :
        "**Textbook search is unavailable.** No search was performed. If running locally, start `slide/rag_server.py` and try again.";

      appendChatMessage('ai', fallbackMsg);
    }
  }

  if (btnSendChat) {
    btnSendChat.addEventListener('click', () => handleSendChatMessage());
  }

  if (chatInput) {
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSendChatMessage();
      }
    });
  }

  quickPillBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const promptText = btn.dataset.prompt;
      if (promptText) {
        handleSendChatMessage(promptText);
      }
    });
  });

  // Interactive Lever Simulator Widget Logic
  const leverButtons = document.querySelectorAll('.lever-btn');
  const leverDescription = document.getElementById('lever-description');
  const leverMA = document.getElementById('lever-ma');
  const leverFulcrum = document.querySelector('.lever-fulcrum');

  if (leverButtons.length > 0) {
    leverButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        leverButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const type = btn.dataset.lever;

        if (type === '1') {
          if (leverDescription) {
            leverDescription.innerHTML = isZH ?
              "<strong>一级杠杆 (First Class Lever)：</strong> 支点 (Fulcrum) 位于肌力 ($F_m$) 与阻力 ($F_r$) 之间。<br><em>解剖范例：</em> 肘关节肱三头肌伸展、颈部伸展动作。<br><em>机械优势：</em> 可小于、等于或大于 1.0。" :
              "<strong>1st Class Lever:</strong> Fulcrum is located between Muscle Force ($F_m$) and Resistance Force ($F_r$).<br><em>Examples:</em> Extension of the elbow (Triceps), Neck extension.<br><em>Mechanical Advantage:</em> Can be &lt; 1, = 1, or &gt; 1 depending on moment arm lengths.";
          }
          if (leverMA) leverMA.textContent = isZH ? "MA = 可变 (1.0)" : "MA = Variable (1.0)";
          if (leverFulcrum) leverFulcrum.style.left = "50%";
        } else if (type === '2') {
          if (leverDescription) {
            leverDescription.innerHTML = isZH ?
              "<strong>二级杠杆 (Second Class Lever)：</strong> 阻力 ($F_r$) 位于支点与肌力 ($F_m$) 之间。<br><em>解剖范例：</em> 站姿提踵 (Plantar flexion)。<br><em>机械优势：</em> 恒大于 1.0 (肌力臂长于阻力臂)。极度省力！" :
              "<strong>2nd Class Lever:</strong> Resistance Force ($F_r$) is between Fulcrum and Resistance Force ($F_m$).<br><em>Examples:</em> Standing heel raise (Plantar flexion).<br><em>Mechanical Advantage:</em> Always &gt; 1.0 (Muscle force arm is longer than resistance arm). Requires LESS force to lift load!";
          }
          if (leverMA) leverMA.textContent = isZH ? "MA > 1.0 (省力优势)" : "MA > 1.0 (High Force Advantage)";
          if (leverFulcrum) leverFulcrum.style.left = "15%";
        } else if (type === '3') {
          if (leverDescription) {
            leverDescription.innerHTML = isZH ?
              "<strong>三级杠杆 (Third Class Lever)：</strong> 肌力 ($F_m$) 位于支点与阻力 ($F_r$) 之间。<br><em>解剖范例：</em> 肱二头肌弯举 (Biceps Curl)。<br><em>机械优势：</em> 恒小于 1.0 (肌力臂短于阻力臂)。需要较大肌力，但能获得极高肢体速度与广阔活动范围！" :
              "<strong>3rd Class Lever:</strong> Muscle Force ($F_m$) is between Fulcrum and Resistance Force ($F_r$).<br><em>Examples:</em> Biceps Curl, Elbow Flexion.<br><em>Mechanical Advantage:</em> Always &lt; 1.0 (Muscle force arm is SHORTER than resistance arm). Requires MORE muscle force than load, BUT allows high speed and large range of motion!";
          }
          if (leverMA) leverMA.textContent = isZH ? "MA < 1.0 (速度与活动范围优势)" : "MA < 1.0 (Speed & ROM Advantage)";
          if (leverFulcrum) leverFulcrum.style.left = "15%";
        }
        if (window.renderMathInElement && leverDescription) {
          window.renderMathInElement(leverDescription);
        }
      });
    });
  }

  // Init
  initOverviewModal();
  goToSlide(0);
});
