const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, 'essc-platform');

// Create directories
const dirs = [
    'public',
    'src',
    'src/data',
    'src/components',
    'src/lib'
];
dirs.forEach(dir => {
    fs.mkdirSync(path.join(baseDir, dir), { recursive: true });
});

// 1. .gitignore
fs.writeFileSync(path.join(baseDir, '.gitignore'), `node_modules/
.DS_Store
*.log
`);

// 2. README.md
fs.writeFileSync(path.join(baseDir, 'README.md'), `# ESSC Platform
منصة "ما لا يسع الكيميائي جهله" - Open Source Modular Structure

## مميزات المشروع
- واجهة مستخدم حديثة.
- وضع المحرر (Editor Mode) لتعديل المحتوى وإضافة أفكار الريلز.
- حفظ تلقائي للتقدم عبر IndexedDB.
- تطبيق PWA يعمل بدون إنترنت (Offline Ready).

## كيفية التشغيل
الرجاء استخدام أي خادم ويب محلي:
\`\`\`bash
npx http-server -p 8000
\`\`\`
أو:
\`\`\`bash
python -m http.server 8000
\`\`\`
`);

// 3. courses.json
const origCourses = JSON.parse(fs.readFileSync(path.join(__dirname, 'src/data/courses.json'), 'utf8'));
origCourses.lessons = origCourses.lessons.map(l => {
    return { ...l, reelsIdeas: [] };
});
fs.writeFileSync(path.join(baseDir, 'src/data/courses.json'), JSON.stringify(origCourses, null, 2));

// 4. public/styles.css (copy from original, add editor mode styles)
let css = fs.readFileSync(path.join(__dirname, 'public/styles.css'), 'utf8');
css += `
/* Editor Mode Styles */
.editor-modal {
    position: fixed;
    top: 0; left: 0; width: 100%; height: 100%;
    background: rgba(10, 17, 26, 0.9);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
}
.editor-content {
    background: var(--surface);
    border: 1px solid var(--border2);
    border-radius: 12px;
    padding: 24px;
    width: 90%;
    max-width: 600px;
    max-height: 90vh;
    overflow-y: auto;
}
.editor-content h2 { color: var(--gold2); margin-bottom: 16px; font-family: 'Amiri', serif;}
.editor-group { margin-bottom: 16px; }
.editor-group label { display: block; color: var(--text-dim); margin-bottom: 8px; font-size: 14px; }
.editor-group textarea {
    width: 100%;
    background: var(--bg);
    border: 1px solid var(--border);
    color: var(--text-bright);
    padding: 12px;
    border-radius: 6px;
    min-height: 80px;
    font-family: inherit;
    resize: vertical;
}
.editor-actions { display: flex; justify-content: flex-end; gap: 12px; margin-top: 24px; }
.editor-mode-active {
    border: 2px dashed var(--gold);
}
`;
fs.writeFileSync(path.join(baseDir, 'public/styles.css'), css);

// 5. public/manifest.json
fs.writeFileSync(path.join(baseDir, 'public/manifest.json'), JSON.stringify({
    "name": "ما لا يسع الكيميائي جهله",
    "short_name": "الكيميائي",
    "description": "منصة تعليمية كيميائية صناعية مفتوحة المصدر",
    "start_url": "/public/index.html",
    "display": "standalone",
    "background_color": "#0a111a",
    "theme_color": "#0a111a",
    "orientation": "portrait-primary",
    "icons": [
      {
        "src": "icon.png",
        "sizes": "192x192",
        "type": "image/png"
      }
    ]
}, null, 2));

// 6. public/sw.js
fs.writeFileSync(path.join(baseDir, 'public/sw.js'), `// Service Worker
const CACHE_NAME = 'essc-cache-v1';
const urlsToCache = [
  '/',
  '/public/index.html',
  '/public/styles.css',
  '/src/app.js',
  '/src/lib/db.js',
  '/src/components/LessonCard.js',
  '/src/components/StageCard.js',
  '/src/data/courses.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      if (response) return response;
      return fetch(event.request).then(res => {
        if(!res || res.status !== 200 || res.type !== 'basic') return res;
        const responseToCache = res.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseToCache));
        return res;
      });
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => Promise.all(
      cacheNames.filter(name => name !== CACHE_NAME).map(name => caches.delete(name))
    ))
  );
});
`);

// 7. public/index.html
let html = fs.readFileSync(path.join(__dirname, 'public/index.html'), 'utf8');
html = html.replace('<div class="tb-actions">', \`<div class="tb-actions">
      <button class="tb-btn tb-btn-ghost" id="editor-mode-btn" onclick="window.toggleEditorMode()" style="color:var(--gold)">✏️ Editor Mode</button>
\`);
// Clean old scripts entirely at the end
html = html.replace(/<script type="module" src="\.\.\/src\/app\.js"><\/script>[\s\S]*<\/body>/, \`<script type="module" src="../src/app.js"></script>
</body>
\`);
html = html.replace('<link rel="manifest" href="manifest.json">', '<link rel="manifest" href="/public/manifest.json">');
fs.writeFileSync(path.join(baseDir, 'public/index.html'), html);

// 8. src/lib/db.js (includes edited lessons)
fs.writeFileSync(path.join(baseDir, 'src/lib/db.js'), `export const dbInterface = {
  dbName: 'essc_platform',
  dbVersion: 2,
  storeNames: { progress: 'progress', edits: 'edited_lessons' },

  init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);
      request.onerror = e => reject('IndexedDB error: ' + e.target.error);
      request.onsuccess = e => resolve(e.target.result);
      request.onupgradeneeded = e => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(this.storeNames.progress)) {
          db.createObjectStore(this.storeNames.progress, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(this.storeNames.edits)) {
          db.createObjectStore(this.storeNames.edits, { keyPath: 'id' });
        }
      };
    });
  },

  async getCompletedLessons() {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([this.storeNames.progress], 'readonly');
      const store = tx.objectStore(this.storeNames.progress);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result.map(i => i.id));
      req.onerror = e => reject(e.target.error);
    });
  },

  async toggleComplete(id) {
    const db = await this.init();
    return new Promise((resolve, reject) => {
        const tx = db.transaction([this.storeNames.progress], 'readwrite');
        const store = tx.objectStore(this.storeNames.progress);
        const req = store.get(id);
        req.onsuccess = () => {
            if (req.result) store.delete(id).onsuccess = () => resolve({ id, status: 'removed' });
            else store.add({ id, timestamp: Date.now() }).onsuccess = () => resolve({ id, status: 'added' });
        };
        req.onerror = e => reject(e.target.error);
    });
  },
  
  async saveEditedLesson(lesson) {
    const db = await this.init();
    return new Promise((resolve, reject) => {
        const tx = db.transaction([this.storeNames.edits], 'readwrite');
        const store = tx.objectStore(this.storeNames.edits);
        store.put(lesson).onsuccess = () => resolve(true);
        tx.onerror = e => reject(e.target.error);
    });
  },

  async getAllEditedLessons() {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([this.storeNames.edits], 'readonly');
      const store = tx.objectStore(this.storeNames.edits);
      const req = store.getAll();
      req.onsuccess = () => {
          const dict = {};
          req.result.forEach(l => dict[l.id] = l);
          resolve(dict);
      };
      req.onerror = e => reject(e.target.error);
    });
  }
};
`);

// 9. src/components/LessonCard.js
fs.writeFileSync(path.join(baseDir, 'src/components/LessonCard.js'), `const diffLabel = {basic: 'أساسي', inter: 'متوسط', adv: 'متقدم'};
const diffClass = {basic: 'diff-basic', inter: 'diff-inter', adv: 'diff-adv'};

export function createLessonCard(lesson, isDone, stageColor) {
  return \`
    <div class="lesson-card \${isDone ? 'completed' : ''}" onclick="window.openLesson(\${lesson.id})" style="border-top:2px solid \${stageColor}22">
      <div class="completed-check">✓</div>
      <div class="lesson-card-top">
        <div class="lesson-num" style="background:\${stageColor}22;color:\${stageColor}">\${String(lesson.id).padStart(2,'0')}</div>
        <div class="lesson-card-info">
          <div class="lesson-title">\${lesson.title}</div>
          <div class="lesson-concept">\${lesson.concept}</div>
        </div>
      </div>
      <div class="lesson-card-tags">
        \${lesson.industries.map(ind => \`<span class="ind-tag">\${ind}</span>\`).join('')}
      </div>
      <div class="lesson-card-bottom">
        <span class="diff-badge \${diffClass[lesson.diff]}">\${diffLabel[lesson.diff]}</span>
        <span style="font-size:11px;color:var(--text-dim)">م\${lesson.stage} · \${lesson.module.substring(0,20)}\${lesson.module.length > 20 ? '...' : ''}</span>
      </div>
    </div>
  \`;
}
`);

// 10. src/components/StageCard.js
fs.writeFileSync(path.join(baseDir, 'src/components/StageCard.js'), `export function createStageCard(stage, lessons, completedLessons) {
  const done = lessons.filter(l => completedLessons.includes(l.id)).length;
  const pct = lessons.length === 0 ? 0 : Math.round((done / lessons.length) * 100);
  
  return \`
    <div class="stage-card" onclick="window.filterLessons('stage-\${stage.id}', null); window.showView('curriculum')">
      <div class="stage-card-num">\${String(stage.id).padStart(2,'0')}</div>
      <div class="stage-card-header">
        <div class="stage-card-dot" style="background:\${stage.color}"></div>
        <div class="stage-card-title">المرحلة \${stage.id}: \${stage.title}</div>
      </div>
      <div class="stage-card-q">\${stage.q}</div>
      <div class="stage-card-meta">
        <span class="stage-meta-pill">\${stage.modules.length} وحدات</span>
        <span class="stage-meta-pill">\${lessons.length} درس</span>
        <span class="stage-meta-pill" style="color:\${stage.color}">\${done}/\${lessons.length} مكتمل</span>
      </div>
      <div class="stage-card-progress">
        <div class="stage-card-progress-bar" style="width:\${pct}%;background:\${stage.color}"></div>
      </div>
    </div>
  \`;
}
`);

// 11. src/app.js (with Editor Mode logic)
let appjs = fs.readFileSync(path.join(__dirname, 'src/app.js'), 'utf8');
appjs = appjs.replace('let STAGES = [];', \`let STAGES = [];
let originalLESSONS = [];
let editedLessonsDict = {};
let editorMode = false;\`);

appjs = appjs.replace('LESSONS = data.lessons;', \`originalLESSONS = data.lessons;
        editedLessonsDict = await dbInterface.getAllEditedLessons();
        LESSONS = originalLESSONS.map(l => editedLessonsDict[l.id] ? {...l, ...editedLessonsDict[l.id]} : l);
\`);

// Integrate editor mode into window functions
appjs += \`
// --- Editor Mode Logic ---
window.toggleEditorMode = function() {
    editorMode = !editorMode;
    const btn = document.getElementById('editor-mode-btn');
    if (editorMode) {
        btn.style.background = 'var(--gold)';
        btn.style.color = '#fff';
        document.body.classList.add('editor-mode-active');
    } else {
        btn.style.background = 'transparent';
        btn.style.color = 'var(--gold)';
        document.body.classList.remove('editor-mode-active');
        if (document.getElementById('editor-modal')) {
            document.getElementById('editor-modal').remove();
        }
    }
    
    // If currently viewing a lesson, reopen it to show editor button
    if (currentView === 'lesson-detail' && currentLesson) {
        window.openLesson(currentLesson.id);
    }
};

window.openEditorForLesson = function(id) {
    const l = LESSONS.find(x => x.id === id);
    if (!l) return;
    
    // Create Modal
    const modal = document.createElement('div');
    modal.id = 'editor-modal';
    modal.className = 'editor-modal';
    
    modal.innerHTML = \\\`
        <div class="editor-content">
            <h2>تعديل الدرس: \${l.title}</h2>
            <div class="editor-group">
                <label>Concept (المفهوم)</label>
                <textarea id="edit-concept">\${l.concept || ''}</textarea>
            </div>
            <div class="editor-group">
                <label>Foundation (الأساس العلمي)</label>
                <textarea id="edit-foundation">\${l.foundation || ''}</textarea>
            </div>
            <div class="editor-group">
                <label>Example (مثال حقيقي)</label>
                <textarea id="edit-example">\${l.example || ''}</textarea>
            </div>
            <div class="editor-group">
                <label>Failure (حالة فشل)</label>
                <textarea id="edit-failure">\${l.failure || ''}</textarea>
            </div>
            <div class="editor-group">
                <label>Decision (سيناريو القرار)</label>
                <textarea id="edit-decision">\${l.decision || ''}</textarea>
            </div>
            <div class="editor-group">
                <label>Reels Ideas (أفكار ريلز - منفصلة بفاصلة أو سطر جديد)</label>
                <textarea id="edit-reels">\${l.reelsIdeas ? l.reelsIdeas.join('\\\\n') : ''}</textarea>
            </div>
            <div class="editor-actions">
                <button class="tb-btn tb-btn-ghost" onclick="document.getElementById('editor-modal').remove()">إلغاء</button>
                <button class="tb-btn tb-btn-gold" onclick="window.saveLessonEdits(\${l.id})">حفظ التعديلات</button>
            </div>
        </div>
    \\\`;
    document.body.appendChild(modal);
};

window.saveLessonEdits = async function(id) {
    const rawReels = document.getElementById('edit-reels').value;
    const reelsIdeas = rawReels.split('\\\\n').map(x=>x.trim()).filter(x=>x);
    
    const updatedLesson = {
        concept: document.getElementById('edit-concept').value,
        foundation: document.getElementById('edit-foundation').value,
        example: document.getElementById('edit-example').value,
        failure: document.getElementById('edit-failure').value,
        decision: document.getElementById('edit-decision').value,
        reelsIdeas: reelsIdeas
    };
    
    // Save to IndexedDB
    const fullLesson = { ...LESSONS.find(x=>x.id===id), ...updatedLesson };
    await dbInterface.saveLessonEdits ? dbInterface.saveLessonEdits(fullLesson) : await dbInterface.saveEditedLesson(fullLesson);
    
    // Update local state
    const idx = LESSONS.findIndex(x=>x.id===id);
    LESSONS[idx] = fullLesson;
    
    document.getElementById('editor-modal').remove();
    window.openLesson(id); // refresh
    buildCurriculum(); // refresh grid
};
\`;

// Inject the edit button into the openLesson template rendering
appjs = appjs.replace(\`<div class="ld-badges">\`, \`
                \${editorMode ? \\\`<button class="tb-btn tb-btn-gold" style="position:absolute;left:0;top:0;" onclick="window.openEditorForLesson(\\\${l.id})">✏️ تحرير الدرس</button>\\\` : ''}
                <div class="ld-badges">\`);

fs.writeFileSync(path.join(baseDir, 'src/app.js'), appjs);

console.log("ESSC Platform fully generated!");
