// DOM Elements
const notesList = document.getElementById('notes-list');
const newNoteBtn = document.getElementById('new-note-btn');
const saveNoteBtn = document.getElementById('save-note-btn');
const deleteNoteBtn = document.getElementById('delete-note-btn');
const exportNoteBtn = document.getElementById('export-note-btn');
const exportPdfBtn = document.getElementById('export-pdf-btn');
const noteTitle = document.getElementById('note-title');
const noteContent = document.getElementById('note-content');
const lastSaved = document.getElementById('last-saved');
const fontFamily = document.getElementById('font-family');
const fontSize = document.getElementById('font-size');
const darkModeToggle = document.getElementById('dark-mode-toggle');

// App State
let notes = [];
let currentNoteId = null;
let darkMode = false;

// Initialize the app
function initApp() {
    loadNotesFromLocalStorage();
    loadDarkModePreference();
    renderNotesList();
    setupEventListeners();
    applyFontSettings();
}

// Load notes from localStorage
function loadNotesFromLocalStorage() {
    const savedNotes = localStorage.getItem('notes');
    if (savedNotes) {
        notes = JSON.parse(savedNotes);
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
}

// Render the notes list
function renderNotesList() {
    notesList.innerHTML = '';
    
    if (notes.length === 0) {
        const emptyMessage = document.createElement('p');
        emptyMessage.textContent = 'No notes yet. Create one!';
        emptyMessage.style.padding = '10px';
        emptyMessage.style.color = '#777';
        notesList.appendChild(emptyMessage);
        return;
    }
    
    notes.forEach(note => {
        const li = document.createElement('li');
        li.textContent = note.title || 'Untitled Note';
        li.dataset.id = note.id;
        
        if (note.id === currentNoteId) {
            li.classList.add('active');
        }
        
        li.addEventListener('click', () => {
            selectNote(note.id);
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
        fontFamily: fontFamily.value,
        fontSize: fontSize.value
    };
    
    notes.unshift(newNote);
    currentNoteId = newNote.id;
    
    renderNotesList();
    displayNote(newNote);
    noteTitle.focus();
    
    saveNotesToLocalStorage();
}

// Select a note
function selectNote(id) {
    currentNoteId = id;
    const note = notes.find(note => note.id === id);
    
    if (note) {
        displayNote(note);
        
        // Update active class
        const items = notesList.querySelectorAll('li');
        items.forEach(item => {
            if (item.dataset.id === id) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }
}

// Display a note in the editor
function displayNote(note) {
    noteTitle.value = note.title;
    noteContent.value = note.content;
    
    // Apply font settings from the note
    if (note.fontFamily) {
        fontFamily.value = note.fontFamily;
    }
    
    if (note.fontSize) {
        fontSize.value = note.fontSize;
    }
    
    applyFontSettings();
    
    const date = new Date(note.updatedAt);
    lastSaved.textContent = `Last saved: ${date.toLocaleString()}`;
}

// Save the current note
function saveCurrentNote() {
    if (currentNoteId === null) {
        createNewNote();
        return;
    }
    
    const noteIndex = notes.findIndex(note => note.id === currentNoteId);
    
    if (noteIndex !== -1) {
        notes[noteIndex].title = noteTitle.value;
        notes[noteIndex].content = noteContent.value;
        notes[noteIndex].updatedAt = new Date().toISOString();
        notes[noteIndex].fontFamily = fontFamily.value;
        notes[noteIndex].fontSize = fontSize.value;
        
        saveNotesToLocalStorage();
        renderNotesList();
        
        const date = new Date(notes[noteIndex].updatedAt);
        lastSaved.textContent = `Last saved: ${date.toLocaleString()}`;
    }
}

// Delete the current note
function deleteCurrentNote() {
    if (currentNoteId === null) return;
    
    if (confirm('Are you sure you want to delete this note?')) {
        notes = notes.filter(note => note.id !== currentNoteId);
        saveNotesToLocalStorage();
        
        if (notes.length > 0) {
            currentNoteId = notes[0].id;
            renderNotesList();
            displayNote(notes[0]);
        } else {
            currentNoteId = null;
            renderNotesList();
            noteTitle.value = '';
            noteContent.value = '';
            lastSaved.textContent = 'Not saved yet';
        }
    }
}

// Export note as HTML
function exportNoteAsHtml() {
    if (currentNoteId === null) {
        alert('Please create a note first');
        return;
    }
    
    const note = notes.find(note => note.id === currentNoteId);
    
    if (!note) return;
    
    const title = note.title || 'Untitled Note';
    const content = note.content;
    const fontFam = note.fontFamily || 'Roboto';
    const fontSz = note.fontSize || '14px';
    
    // Determine if dark mode should be applied to exported HTML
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
            line-height: 1.6;
            color: ${isDarkMode === 'dark' ? '#e0e0e0' : '#333'};
            background-color: ${isDarkMode === 'dark' ? '#1a1a1a' : '#ffffff'};
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
        }
        h1 {
            color: ${isDarkMode === 'dark' ? '#4a6fa5' : '#4a6fa5'};
            border-bottom: 2px solid ${isDarkMode === 'dark' ? '#444' : '#e0e0e0'};
            padding-bottom: 10px;
        }
        .note-content {
            white-space: pre-wrap;
        }
        .note-footer {
            margin-top: 30px;
            color: ${isDarkMode === 'dark' ? '#aaa' : '#777'};
            font-size: 12px;
            text-align: right;
        }
    </style>
</head>
<body>
    <h1>${title}</h1>
    <div class="note-content">${content}</div>
    <div class="note-footer">
        Exported from My Notes App on ${new Date().toLocaleString()}
    </div>
</body>
</html>
    `;
    
    // Create a blob and download link
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.html`;
    document.body.appendChild(a);
    a.click();
    
    // Clean up
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 100);
}

// Apply font settings to the editor
function applyFontSettings() {
    noteContent.style.fontFamily = fontFamily.value;
    noteContent.style.fontSize = fontSize.value;
}

// Export note as PDF
function exportNoteAsPdf() {
    if (currentNoteId === null) {
        alert('Please create a note first');
        return;
    }
    
    const note = notes.find(note => note.id === currentNoteId);
    
    if (!note) return;
    
    const title = note.title || 'Untitled Note';
    const content = note.content;
    
    // Create new jsPDF instance
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Set font size and add title
    doc.setFontSize(18);
    doc.text(title, 20, 20);
    
    // Add horizontal line
    doc.setLineWidth(0.5);
    doc.line(20, 25, 190, 25);
    
    // Add content with proper font size
    doc.setFontSize(12);
    
    // Split text to fit on page and handle line breaks
    const splitText = doc.splitTextToSize(content, 170);
    doc.text(splitText, 20, 35);
    
    // Add footer
    doc.setFontSize(10);
    doc.text(`Exported from My Notes App on ${new Date().toLocaleString()}`, 20, 280);
    
    // Save the PDF
    doc.save(`${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`);
}

// Setup event listeners
function setupEventListeners() {
    newNoteBtn.addEventListener('click', createNewNote);
    saveNoteBtn.addEventListener('click', saveCurrentNote);
    deleteNoteBtn.addEventListener('click', deleteCurrentNote);
    exportNoteBtn.addEventListener('click', exportNoteAsHtml);
    exportPdfBtn.addEventListener('click', exportNoteAsPdf);
    darkModeToggle.addEventListener('click', toggleDarkMode);
    
    // Auto-save when typing stops
    let typingTimer;
    const doneTypingInterval = 1000; // 1 second
    
    noteTitle.addEventListener('input', () => {
        clearTimeout(typingTimer);
        typingTimer = setTimeout(saveCurrentNote, doneTypingInterval);
    });
    
    noteContent.addEventListener('input', () => {
        clearTimeout(typingTimer);
        typingTimer = setTimeout(saveCurrentNote, doneTypingInterval);
    });
    
    // Font settings
    fontFamily.addEventListener('change', () => {
        applyFontSettings();
        if (currentNoteId) saveCurrentNote();
    });
    
    fontSize.addEventListener('change', () => {
        applyFontSettings();
        if (currentNoteId) saveCurrentNote();
    });
}

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);