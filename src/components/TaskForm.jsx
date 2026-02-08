import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import './TaskForm.css';

function TaskForm({ projects, onSubmit, onClose, editTask, existingTasks }) {
  const [formData, setFormData] = useState({
    title: '',
    project_id: '',
    description: '',
    links: '',
    document_links: '',
    working_notes: '',
    is_idea: false,
    is_backlog: false,
  });

  const [linksList, setLinksList] = useState(['']);
  const [documentsList, setDocumentsList] = useState(['']);

  useEffect(() => {
    if (editTask) {
      setFormData({
        id: editTask.id,
        title: editTask.title || '',
        project_id: editTask.project_id || '',
        description: editTask.description || '',
        links: editTask.links || '',
        document_links: editTask.document_links || '',
        working_notes: editTask.working_notes || '',
        is_idea: !!editTask.is_idea,
        is_backlog: !!editTask.is_backlog,
      });
      
      // Parse comma-separated links into arrays
      if (editTask.links) {
        setLinksList(editTask.links.split(',').map(l => l.trim()).filter(l => l));
      }
      if (editTask.document_links) {
        setDocumentsList(editTask.document_links.split(',').map(l => l.trim()).filter(l => l));
      }
    }
  }, [editTask]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleLinkChange = (index, value) => {
    const newLinks = [...linksList];
    newLinks[index] = value;
    setLinksList(newLinks);
  };

  const addLink = () => {
    setLinksList([...linksList, '']);
  };

  const removeLink = (index) => {
    const newLinks = linksList.filter((_, i) => i !== index);
    setLinksList(newLinks.length > 0 ? newLinks : ['']);
  };

  const handleDocumentChange = (index, value) => {
    const newDocs = [...documentsList];
    newDocs[index] = value;
    setDocumentsList(newDocs);
  };

  const addDocument = () => {
    setDocumentsList([...documentsList, '']);
  };

  const removeDocument = (index) => {
    const newDocs = documentsList.filter((_, i) => i !== index);
    setDocumentsList(newDocs.length > 0 ? newDocs : ['']);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert('Please enter a task title');
      return;
    }
    if (!formData.project_id) {
      alert('Please select a project');
      return;
    }
    
    // Check for duplicate title within the same project (exclude current task if editing)
    const duplicateTask = existingTasks?.find(task =>
      task.title.toLowerCase() === formData.title.trim().toLowerCase() &&
      task.project_id === parseInt(formData.project_id) &&
      task.id !== formData.id
    );
    
    if (duplicateTask) {
      alert('A task with this title already exists in this project. Please use a unique title within the project.');
      return;
    }
    
    // Convert arrays to comma-separated strings
    const links = linksList.filter(l => l.trim()).join(', ');
    const document_links = documentsList.filter(d => d.trim()).join(', ');
    
    const submitData = {
      ...formData,
      links,
      document_links,
      working_notes: formData.working_notes,
      is_idea: formData.is_idea,
      is_backlog: formData.is_backlog
    };
    
    console.log('Submitting task data:', submitData);
    onSubmit(submitData);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{editTask ? 'Edit Task' : 'Create New Task'}</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="task-form">
          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter task title"
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="project_id">Project *</label>
            <select
              id="project_id"
              name="project_id"
              value={formData.project_id}
              onChange={handleChange}
              required
            >
              <option value="">Select a project (required)</option>
              {projects.map(project => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter task description"
              rows="4"
            />
          </div>

          <div className="form-group">
            <div className="form-group-header">
              <label>Links</label>
              <button type="button" className="add-item-btn" onClick={addLink}>
                <Plus size={16} /> Add Link
              </button>
            </div>
            {linksList.map((link, index) => (
              <div key={index} className="input-with-remove">
                <input
                  type="text"
                  value={link}
                  onChange={(e) => handleLinkChange(index, e.target.value)}
                  placeholder="https://example.com"
                />
                {linksList.length > 1 && (
                  <button
                    type="button"
                    className="remove-item-btn"
                    onClick={() => removeLink(index)}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="form-group">
            <div className="form-group-header">
              <label>Document Links</label>
              <button type="button" className="add-item-btn" onClick={addDocument}>
                <Plus size={16} /> Add Document
              </button>
            </div>
            {documentsList.map((doc, index) => (
              <div key={index} className="input-with-remove">
                <input
                  type="text"
                  value={doc}
                  onChange={(e) => handleDocumentChange(index, e.target.value)}
                  placeholder="https://docs.example.com"
                />
                {documentsList.length > 1 && (
                  <button
                    type="button"
                    className="remove-item-btn"
                    onClick={() => removeDocument(index)}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="form-group">
            <label htmlFor="working_notes">📝 Working Notes</label>
            <textarea
              id="working_notes"
              name="working_notes"
              value={formData.working_notes}
              onChange={handleChange}
              placeholder="Add your working notes, progress updates, or reminders here..."
              rows="6"
              className="editor-textarea"
            />
            <p className="form-hint">Use this space to track progress, add reminders, or jot down ideas related to this task</p>
          </div>

          <div className="form-group-checkboxes">
            <label className="checkbox-label-form">
              <input
                type="checkbox"
                name="is_idea"
                checked={formData.is_idea}
                onChange={handleChange}
              />
              <span className="checkbox-text">
                💡 Mark as Idea
              </span>
            </label>
            
            <label className="checkbox-label-form">
              <input
                type="checkbox"
                name="is_backlog"
                checked={formData.is_backlog}
                onChange={handleChange}
              />
              <span className="checkbox-text">
                📦 Mark as Backlog
              </span>
            </label>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-submit">
              {editTask ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskForm;
