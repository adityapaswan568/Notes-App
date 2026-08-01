// DOM Elements
const container = document.querySelector('.container');
const notesList = document.getElementById('notes-list');
const newNoteBtn = document.getElementById('new-note-btn');
const emptyNewNoteBtn = document.getElementById('empty-new-note-btn');
const floatingNewBtn = document.getElementById('floating-new-btn');
const saveNoteBtn = document.getElementById('save-note-btn');
const deleteNoteBtn = document.getElementById('delete-note-btn');
const exportNoteBtn = document.getElementById('export-note-btn');
const exportMdBtn = document.getElementById('export-md-btn');
const exportDropdownTrigger = document.getElementById('export-dropdown-trigger');
const exportDropdown = document.getElementById('export-dropdown');
const noteTitle = document.getElementById('note-title');
const noteContent = document.getElementById('note-content');
const lastSaved = document.getElementById('last-saved');
const fontFamily = document.getElementById('font-family');
const fontSize = document.getElementById('font-size');
const noteCategory = document.getElementById('note-category');
const darkModeToggle = document.getElementById('dark-mode-toggle');
const searchBar = document.getElementById('search-bar');
const clearSearchBtn = document.getElementById('clear-search-btn');
const colorPalette = document.getElementById('color-palette');
const emptyState = document.getElementById('empty-state');
const editorWrapper = document.getElementById('editor-wrapper');
const charCount = document.getElementById('char-count');
const wordCount = document.getElementById('word-count');
const readTime = document.getElementById('read-time');
const saveStatusDot = document.getElementById('save-status-dot');
const sidebarToggleMobile = document.getElementById('sidebar-toggle-mobile');

// Category Navigation Elements
const categoryTabs = document.querySelectorAll('.category-tab');
const countAll = document.getElementById('count-all');
const countAllMenu = document.getElementById('count-all-menu');
const countPersonal = document.getElementById('count-personal');
const countWork = document.getElementById('count-work');
const countIdeas = document.getElementById('count-ideas');
const countTodo = document.getElementById('count-todo');
const categoriesTrigger = document.getElementById('categories-dropdown-trigger');
const categoryDropdownMenu = document.getElementById('category-dropdown-menu');
const activeCatIndicator = document.getElementById('active-cat-indicator');
const activeCatLabel = document.getElementById('active-cat-label');
const resizeHandle = document.getElementById('resize-handle');
const notesListSection = document.getElementById('notes-list-section');

// App State
let notes = [];
let currentNoteId = null;
let darkMode = false;
let searchQuery = '';
let selectedCategoryFilter = 'all';

// Initialize the app
function initApp() {
    loadNotesFromLocalStorage();
    loadDarkModePreference();
    setupEventListeners();
    updateCategoryCounts();
    renderNotesList();
    
    // Auto-select first note if available, otherwise show empty state
    if (notes.length > 0) {
        selectNote(notes[0].id);
    } else {
        showEmptyState();
    }
}

// Load notes from localStorage and migrate missing attributes safely
function loadNotesFromLocalStorage() {
    const savedNotes = localStorage.getItem('notes');
    if (savedNotes) {
        try {
            notes = JSON.parse(savedNotes);
            // Schema Migration: Ensure all loaded notes have category and color attributes
            notes.forEach(note => {
                if (!note.category) note.category = 'personal';
                if (!note.color) note.color = 'default';
            });
        } catch (e) {
            console.error('Failed to parse notes from local storage:', e);
            notes = [];
        }
    }
}

// Load dark mode preference from localStorage
function loadDarkModePreference() {
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode === 'true') {
        darkMode = true;
        document.body.classList.add('dark-mode');
    }
}

// Toggle dark mode
function toggleDarkMode() {
    darkMode = !darkMode;
    if (darkMode) {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
    localStorage.setItem('darkMode', darkMode);
}

// Save notes to localStorage
function saveNotesToLocalStorage() {
    localStorage.setItem('notes', JSON.stringify(notes));
    updateCategoryCounts();
}

// Show empty editor state
function showEmptyState() {
    emptyState.style.display = 'flex';
    editorWrapper.style.display = 'none';
    currentNoteId = null;
    
    // De-activate active items in sidebar
    const items = notesList.querySelectorAll('li');
    items.forEach(item => item.classList.remove('active'));
}

// Hide empty editor state and show editor wrapper
function hideEmptyState() {
    emptyState.style.display = 'none';
    editorWrapper.style.display = 'flex';
}

// Format relative date helper for cards
function formatRelativeDate(isoString) {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (isNaN(date.getTime())) return 'Just now';
    if (diffMs < 0) return 'Just now';
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

// Update counters display for sidebar categories
function updateCategoryCounts() {
    const total = notes.length;
    const personal = notes.filter(n => n.category === 'personal').length;
    const work = notes.filter(n => n.category === 'work').length;
    const ideas = notes.filter(n => n.category === 'ideas').length;
    const todo = notes.filter(n => n.category === 'todo').length;

    if (countAll) countAll.textContent = total;
    if (countAllMenu) countAllMenu.textContent = total;
    if (countPersonal) countPersonal.textContent = personal;
    if (countWork) countWork.textContent = work;
    if (countIdeas) countIdeas.textContent = ideas;
    if (countTodo) countTodo.textContent = todo;

    // Keep trigger badge in sync with current filter
    const activeTab = document.querySelector('.category-tab.active');
    if (activeTab && countAll) {
        const filterCount = selectedCategoryFilter === 'all' ? total
            : notes.filter(n => n.category === selectedCategoryFilter).length;
        countAll.textContent = filterCount;
    }
}

// Render the notes list
function renderNotesList() {
    notesList.innerHTML = '';
    
    // Filter notes based on active Category and Search query
    const filteredNotes = notes.filter(note => {
        const matchesCategory = selectedCategoryFilter === 'all' || note.category === selectedCategoryFilter;
        
        const titleMatch = (note.title || '').toLowerCase().includes(searchQuery.toLowerCase());
        const contentMatch = (note.content || '').toLowerCase().includes(searchQuery.toLowerCase());
        const matchesSearch = titleMatch || contentMatch;
        
        return matchesCategory && matchesSearch;
    });
    
    if (filteredNotes.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-state-content';
        emptyMessage.style.padding = '30px 10px';
        emptyMessage.style.textAlign = 'center';
        emptyMessage.style.color = 'var(--text-secondary)';
        
        const msg = document.createElement('p');
        msg.textContent = searchQuery ? 'No matching notes found.' : 'No notes in this category.';
        msg.style.fontSize = '14px';
        emptyMessage.appendChild(msg);
        notesList.appendChild(emptyMessage);
        return;
    }
    
    filteredNotes.forEach(note => {
        const li = document.createElement('li');
        li.className = `note-card accent-${note.color || 'default'}`;
        li.dataset.id = note.id;
        
        if (note.id === currentNoteId) {
            li.classList.add('active');
        }
        
        // Note Card Header
        const cardHeader = document.createElement('div');
        cardHeader.className = 'note-item-header';
        
        const titleSpan = document.createElement('span');
        titleSpan.className = 'note-item-title';
        titleSpan.textContent = note.title || 'Untitled Note';
        titleSpan.title = note.title || 'Untitled Note'; // Tooltip for truncated titles
        cardHeader.appendChild(titleSpan);
        
        // Quick delete button on hover
        const cardDelete = document.createElement('button');
        cardDelete.className = 'note-card-delete';
        cardDelete.setAttribute('aria-label', 'Delete note');
        cardDelete.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
        `;
        cardDelete.addEventListener('click', (e) => {
            e.stopPropagation(); // Avoid selecting card
            deleteNoteById(note.id);
        });
        cardHeader.appendChild(cardDelete);
        
        li.appendChild(cardHeader);
        
        // Note Card Content Preview snippet
        const snippetDiv = document.createElement('div');
        snippetDiv.className = 'note-item-preview';
        const rawContent = note.content || '';
        snippetDiv.textContent = rawContent.trim() ? rawContent : 'Empty note';
        li.appendChild(snippetDiv);
        
        // Note Card Footer
        const cardFooter = document.createElement('div');
        cardFooter.className = 'note-item-footer';
        
        const dateSpan = document.createElement('span');
        dateSpan.className = 'note-item-date';
        dateSpan.textContent = formatRelativeDate(note.updatedAt);
        cardFooter.appendChild(dateSpan);
        
        const metaDiv = document.createElement('div');
        metaDiv.className = 'note-item-meta';
        
        const tagSpan = document.createElement('span');
        tagSpan.className = `note-item-tag tag-${note.category}`;
        tagSpan.textContent = note.category;
        metaDiv.appendChild(tagSpan);
        
        cardFooter.appendChild(metaDiv);
        li.appendChild(cardFooter);
        
        // Select handler
        li.addEventListener('click', () => {
            selectNote(note.id);
            // Hide sidebar on mobile screen once selected
            if (window.innerWidth <= 768) {
                container.classList.remove('show-sidebar');
            }
        });
        
        notesList.appendChild(li);
    });
}

// Create a new note
function createNewNote() {
    const newNote = {
        id: Date.now().toString(),
        title: '',
        content: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        fontFamily: fontFamily.value || 'Inter',
        fontSize: fontSize.value || '15px',
        category: selectedCategoryFilter !== 'all' ? selectedCategoryFilter : 'personal',
        color: 'default'
    };
    
    notes.unshift(newNote);
    currentNoteId = newNote.id;
    
    hideEmptyState();
    saveNotesToLocalStorage();
    renderNotesList();
    displayNote(newNote);
    noteTitle.focus();
}

// Select a note
function selectNote(id) {
    currentNoteId = id;
    const note = notes.find(note => note.id === id);
    
    if (note) {
        hideEmptyState();
        displayNote(note);
        
        // Highlight active item in sidebar
        const items = notesList.querySelectorAll('li');
        items.forEach(item => {
            if (item.dataset.id === id) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    } else {
        showEmptyState();
    }
}

// Display a note in the editor
function displayNote(note) {
    noteTitle.value = note.title;
    noteContent.value = note.content;
    
    // Apply configurations
    if (note.fontFamily) {
        fontFamily.value = note.fontFamily;
    }
    
    if (note.fontSize) {
        fontSize.value = note.fontSize;
    }
    
    if (note.category) {
        noteCategory.value = note.category;
    }
    
    // Highlight correct color in selector palette
    const colorDots = colorPalette.querySelectorAll('.color-dot');
    colorDots.forEach(dot => {
        if (dot.dataset.color === (note.color || 'default')) {
            dot.classList.add('active');
        } else {
            dot.classList.remove('active');
        }
    });
    
    applyFontSettings();
    updateNoteStats();
    updateSavedTimeDisplay(note.updatedAt);
    markStatusAsSaved();
}

// Update the character count, word count, and reading time
function updateNoteStats() {
    const text = noteContent.value || '';
    const charLength = text.length;
    charCount.textContent = `${charLength} character${charLength !== 1 ? 's' : ''}`;
    
    // Simple word extraction
    const wordsArray = text.trim().split(/\s+/).filter(w => w.length > 0);
    const wordLength = wordsArray.length;
    wordCount.textContent = `${wordLength} word${wordLength !== 1 ? 's' : ''}`;
    
    // Average reading time of 200 WPM
    const readMinutes = Math.max(1, Math.ceil(wordLength / 200));
    readTime.textContent = wordLength > 0 ? `${readMinutes} min read` : '0 min read';
}

// Apply font settings
function applyFontSettings() {
    noteContent.style.fontFamily = `'${fontFamily.value}', sans-serif`;
    noteContent.style.fontSize = fontSize.value;
}

// Update save time display
function updateSavedTimeDisplay(isoString) {
    const date = new Date(isoString);
    lastSaved.textContent = `Saved: ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}

// Save status dot display triggers
function markStatusAsUnsaved() {
    saveStatusDot.className = 'save-status-dot unsaved';
    lastSaved.textContent = 'Unsaved changes...';
}

function markStatusAsSaved() {
    saveStatusDot.className = 'save-status-dot saved';
}

// Save the current note
function saveCurrentNote() {
    if (currentNoteId === null) return;
    
    const noteIndex = notes.findIndex(note => note.id === currentNoteId);
    
    if (noteIndex !== -1) {
        notes[noteIndex].title = noteTitle.value;
        notes[noteIndex].content = noteContent.value;
        notes[noteIndex].updatedAt = new Date().toISOString();
        notes[noteIndex].fontFamily = fontFamily.value;
        notes[noteIndex].fontSize = fontSize.value;
        notes[noteIndex].category = noteCategory.value;
        
        // Find current color from selection
        const activeColorDot = colorPalette.querySelector('.color-dot.active');
        notes[noteIndex].color = activeColorDot ? activeColorDot.dataset.color : 'default';
        
        saveNotesToLocalStorage();
        renderNotesList();
        
        updateSavedTimeDisplay(notes[noteIndex].updatedAt);
        markStatusAsSaved();
    }
}

// Delete note helper by ID
function deleteNoteById(id) {
    if (confirm('Are you sure you want to delete this note?')) {
        notes = notes.filter(note => note.id !== id);
        saveNotesToLocalStorage();
        
        if (notes.length > 0) {
            // Select next note, or first one
            const nextActiveId = currentNoteId === id ? notes[0].id : currentNoteId;
            renderNotesList();
            if (nextActiveId) {
                selectNote(nextActiveId);
            } else {
                showEmptyState();
            }
        } else {
            showEmptyState();
            renderNotesList();
        }
    }
}

// Delete current note
function deleteCurrentNote() {
    if (currentNoteId === null) return;
    deleteNoteById(currentNoteId);
}

// Export note as HTML
function exportNoteAsHtml() {
    if (currentNoteId === null) return;
    
    const note = notes.find(note => note.id === currentNoteId);
    if (!note) return;
    
    const title = note.title || 'Untitled Note';
    const content = note.content;
    const fontFam = note.fontFamily || 'Inter';
    const fontSz = note.fontSize || '15px';
    const isDarkMode = darkMode ? 'dark' : 'light';
    
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <link href="https://fonts.googleapis.com/css2?family=${fontFam.replace(' ', '+')}:wght@400;700&display=swap" rel="stylesheet">
    <style>
        body {
            font-family: '${fontFam}', sans-serif;
            font-size: ${fontSz};
            line-height: 1.7;
            color: ${isDarkMode === 'dark' ? '#f8fafc' : '#1e293b'};
            background-color: ${isDarkMode === 'dark' ? '#0f172a' : '#ffffff'};
            max-width: 800px;
            margin: 0 auto;
            padding: 40px 20px;
        }
        h1 {
            color: #6366f1;
            font-size: 28px;
            border-bottom: 2px solid ${isDarkMode === 'dark' ? '#334155' : '#e2e8f0'};
            padding-bottom: 12px;
            margin-bottom: 24px;
        }
        .note-content {
            white-space: pre-wrap;
        }
        .note-footer {
            margin-top: 40px;
            border-top: 1px solid ${isDarkMode === 'dark' ? '#334155' : '#e2e8f0'};
            padding-top: 12px;
            color: #64748b;
            font-size: 12px;
            display: flex;
            justify-content: space-between;
        }
    </style>
</head>
<body>
    <h1>${title}</h1>
    <div class="note-content">${content}</div>
    <div class="note-footer">
        <span>Category: ${note.category}</span>
        <span>Exported from AuraNotes on ${new Date().toLocaleString()}</span>
    </div>
</body>
</html>
    `;
    
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.html`;
    document.body.appendChild(a);
    a.click();
    
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 100);
}

// Export note as Markdown (.md)
function exportNoteAsMarkdown() {
    if (currentNoteId === null) return;
    
    const note = notes.find(note => note.id === currentNoteId);
    if (!note) return;
    
    const title = note.title || 'Untitled Note';
    const content = note.content || '';
    const dateFormatted = new Date(note.updatedAt || Date.now()).toLocaleString();
    
    const markdownContent = `# ${title}\n\n*Category: ${note.category || 'personal'} | Last updated: ${dateFormatted}*\n\n---\n\n${content}\n`;
    
    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`;
    document.body.appendChild(a);
    a.click();
    
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 100);
}

// Setup event listeners
function setupEventListeners() {
    // Buttons click
    newNoteBtn.addEventListener('click', createNewNote);
    emptyNewNoteBtn.addEventListener('click', createNewNote);
    floatingNewBtn.addEventListener('click', () => {
        createNewNote();
        // Shift overlay focus to editor
        container.classList.remove('show-sidebar');
    });
    saveNoteBtn.addEventListener('click', saveCurrentNote);
    deleteNoteBtn.addEventListener('click', deleteCurrentNote);
    darkModeToggle.addEventListener('click', toggleDarkMode);
    
    // Export Dropdown menu interactions
    exportDropdownTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        exportDropdown.classList.toggle('show');
    });
    
    // Close dropdown on click outside
    document.addEventListener('click', () => {
        exportDropdown.classList.remove('show');
    });
    
    exportNoteBtn.addEventListener('click', exportNoteAsHtml);
    exportMdBtn.addEventListener('click', exportNoteAsMarkdown);
    
    // Mobile layouts sidebar controls
    sidebarToggleMobile.addEventListener('click', () => {
        container.classList.toggle('show-sidebar');
    });
    
    // Click outside sidebar on mobile should collapse it
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            const isClickInsideSidebar = e.target.closest('.sidebar');
            const isClickToggle = e.target.closest('.sidebar-toggle-mobile');
            const isClickFAB = e.target.closest('.floating-new');
            
            if (!isClickInsideSidebar && !isClickToggle && !isClickFAB && container.classList.contains('show-sidebar')) {
                container.classList.remove('show-sidebar');
            }
        }
    });

    // Color Selector Palette click bindings
    const colorDots = colorPalette.querySelectorAll('.color-dot');
    colorDots.forEach(dot => {
        dot.addEventListener('click', () => {
            colorDots.forEach(d => d.classList.remove('active'));
            dot.classList.add('active');
            
            if (currentNoteId !== null) {
                const noteIndex = notes.findIndex(n => n.id === currentNoteId);
                if (noteIndex !== -1) {
                    const colorVal = dot.dataset.color;
                    notes[noteIndex].color = colorVal;
                    
                    // Update preview card accent theme color immediately
                    const card = notesList.querySelector(`li[data-id="${currentNoteId}"]`);
                    if (card) {
                        card.className = `note-card active accent-${colorVal}`;
                    }
                    
                    saveCurrentNote();
                }
            }
        });
    });

    // Real-time search filter query binding
    searchBar.addEventListener('input', () => {
        searchQuery = searchBar.value;
        if (searchQuery) {
            clearSearchBtn.style.display = 'flex';
        } else {
            clearSearchBtn.style.display = 'none';
        }
        renderNotesList();
    });
    
    clearSearchBtn.addEventListener('click', () => {
        searchBar.value = '';
        searchQuery = '';
        clearSearchBtn.style.display = 'none';
        renderNotesList();
        searchBar.focus();
    });
    
    // Categories dropdown toggle
    if (categoriesTrigger && categoryDropdownMenu) {
        categoriesTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = categoryDropdownMenu.classList.contains('open');
            categoryDropdownMenu.classList.toggle('open', !isOpen);
            categoriesTrigger.setAttribute('aria-expanded', String(!isOpen));
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#categories-panel')) {
                categoryDropdownMenu.classList.remove('open');
                categoriesTrigger.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // Category Filter Navigation tabs click
    categoryTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            categoryTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            selectedCategoryFilter = tab.dataset.category;

            // Update trigger button appearance
            if (activeCatLabel) activeCatLabel.textContent = tab.dataset.label || tab.querySelector('.cat-label').textContent;
            if (activeCatIndicator) activeCatIndicator.style.background = tab.dataset.color || 'var(--text-secondary)';

            // Sync trigger count badge
            const filterCount = selectedCategoryFilter === 'all'
                ? notes.length
                : notes.filter(n => n.category === selectedCategoryFilter).length;
            if (countAll) countAll.textContent = filterCount;

            // Close dropdown after selection
            if (categoryDropdownMenu) categoryDropdownMenu.classList.remove('open');
            if (categoriesTrigger) categoriesTrigger.setAttribute('aria-expanded', 'false');

            renderNotesList();

            // Auto-select first note matching the selected category filter if available
            const matchingNotes = notes.filter(note => {
                return selectedCategoryFilter === 'all' || note.category === selectedCategoryFilter;
            });
            if (matchingNotes.length > 0) {
                selectNote(matchingNotes[0].id);
            } else {
                showEmptyState();
            }
        });
    });

    // Drag-to-resize the sidebar width
    if (resizeHandle && document.querySelector('.sidebar')) {
        let isDragging = false;
        let startX = 0;
        let startWidth = 0;
        const sidebar = document.querySelector('.sidebar');

        resizeHandle.addEventListener('mousedown', (e) => {
            isDragging = true;
            startX = e.clientX;
            startWidth = sidebar.getBoundingClientRect().width;
            resizeHandle.classList.add('dragging');
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const delta = e.clientX - startX;
            // Constrain sidebar width between 240px and 600px
            const newWidth = Math.max(240, Math.min(startWidth + delta, 600));
            sidebar.style.width = newWidth + 'px';
            sidebar.style.flexShrink = '0';
        });

        document.addEventListener('mouseup', () => {
            if (!isDragging) return;
            isDragging = false;
            resizeHandle.classList.remove('dragging');
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        });
    }

    // Editor Auto-save on typing inputs
    let typingTimer;
    const doneTypingInterval = 800; // auto-save 800ms after user stops typing
    
    noteTitle.addEventListener('input', () => {
        markStatusAsUnsaved();
        clearTimeout(typingTimer);
        typingTimer = setTimeout(saveCurrentNote, doneTypingInterval);
    });
    
    noteContent.addEventListener('input', () => {
        markStatusAsUnsaved();
        updateNoteStats();
        clearTimeout(typingTimer);
        typingTimer = setTimeout(saveCurrentNote, doneTypingInterval);
    });
    
    // Formatting & font configurations dropdown binding
    fontFamily.addEventListener('change', () => {
        applyFontSettings();
        saveCurrentNote();
    });
    
    fontSize.addEventListener('change', () => {
        applyFontSettings();
        saveCurrentNote();
    });
    
    noteCategory.addEventListener('change', () => {
        if (currentNoteId !== null) {
            const noteIndex = notes.findIndex(n => n.id === currentNoteId);
            if (noteIndex !== -1) {
                notes[noteIndex].category = noteCategory.value;
                saveCurrentNote();
                renderNotesList();
            }
        }
    });
}

// Initialize the app when DOM is fully loaded
document.addEventListener('DOMContentLoaded', initApp);