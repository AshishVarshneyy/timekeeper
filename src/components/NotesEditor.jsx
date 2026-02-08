import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Bold, Italic, Code, List, X } from 'lucide-react';
import './NotesEditor.css';

function NotesEditor({ initialNotes, onSave, onCancel }) {
  const [content, setContent] = useState(initialNotes || '');
  const [isPreview, setIsPreview] = useState(false);

  const insertFormatting = (before, after = '') => {
    const textarea = document.getElementById('notes-textarea');
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const newText = content.substring(0, start) + before + selectedText + after + content.substring(end);
    setContent(newText);
    
    // Refocus textarea
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, end + before.length);
    }, 0);
  };

  const formatBold = () => insertFormatting('**', '**');
  const formatItalic = () => insertFormatting('*', '*');
  const formatCode = () => insertFormatting('`', '`');
  const formatCodeBlock = () => insertFormatting('\n```\n', '\n```\n');
  const formatList = () => insertFormatting('- ');

  return (
    <div className="notes-modal-overlay">
      <div className="notes-modal-content">
        <div className="notes-modal-header">
          <h2>📝 Working Notes Editor</h2>
          <button className="close-btn" onClick={onCancel}>
            <X size={24} />
          </button>
        </div>

        <div className="notes-toolbar">
          <div className="toolbar-group">
            <button type="button" className="toolbar-btn" onClick={formatBold} title="Bold">
              <Bold size={18} />
            </button>
            <button type="button" className="toolbar-btn" onClick={formatItalic} title="Italic">
              <Italic size={18} />
            </button>
            <button type="button" className="toolbar-btn" onClick={formatCode} title="Inline Code">
              <Code size={18} />
            </button>
            <button type="button" className="toolbar-btn" onClick={formatCodeBlock} title="Code Block">
              {'{ }'}
            </button>
            <button type="button" className="toolbar-btn" onClick={formatList} title="List">
              <List size={18} />
            </button>
          </div>
          <div className="toolbar-group">
            <button 
              type="button" 
              className={`preview-btn ${isPreview ? 'active' : ''}`}
              onClick={() => setIsPreview(!isPreview)}
            >
              {isPreview ? 'Edit' : 'Preview'}
            </button>
          </div>
        </div>
        
        <div className="notes-editor-body">
          {isPreview ? (
            <div className="notes-preview">
              <ReactMarkdown>{content || '*No content to preview*'}</ReactMarkdown>
            </div>
          ) : (
            <textarea
              id="notes-textarea"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Add your working notes using Markdown...

**Bold text**
*Italic text*
`inline code`
```
code block
```
- List item"
              className="notes-textarea-fullscreen"
              autoFocus
            />
          )}
        </div>
        
        <div className="notes-modal-footer">
          <button type="button" className="notes-btn cancel-btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="notes-btn save-btn" onClick={() => onSave(content)}>
            Save Notes
          </button>
        </div>
      </div>
    </div>
  );
}

export default NotesEditor;
