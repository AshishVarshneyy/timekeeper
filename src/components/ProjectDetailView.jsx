import React, { useState } from 'react';
import { ArrowLeft, Edit2, Trash2, CheckCircle2, Circle, Link as LinkIcon, FileText, Save, X } from 'lucide-react';
import './ProjectDetailView.css';

function ProjectDetailView({ project, tasks, onBack, onTaskUpdate, onTaskDelete, onTasksChange, onDeleteProject, onUpdateProject }) {
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [editedTitle, setEditedTitle] = useState(project.title);
  const [editedDescription, setEditedDescription] = useState(project.description || '');
  const projectTasks = tasks.filter(t => t.project_id === project.id);
  const completedTasks = projectTasks.filter(t => t.completed);
  const activeTasks = projectTasks.filter(t => !t.completed);

  // Extract all links and documents from project tasks
  const allLinks = [];
  const allDocuments = [];
  
  projectTasks.forEach(task => {
    if (task.links) {
      task.links.split(',').forEach(link => {
        const trimmed = link.trim();
        if (trimmed) allLinks.push({ text: trimmed, taskTitle: task.title });
      });
    }
    if (task.document_links) {
      task.document_links.split(',').forEach(doc => {
        const trimmed = doc.trim();
        if (trimmed) allDocuments.push({ text: trimmed, taskTitle: task.title });
      });
    }
  });

  const handleToggleComplete = async (taskId, currentStatus) => {
    try {
      await window.electronAPI.toggleTaskCompletion(taskId, !currentStatus);
      if (onTasksChange) {
        await onTasksChange();
      }
    } catch (error) {
      console.error('Error toggling completion:', error);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await onTaskDelete(taskId);
    }
  };

  const openLink = (url) => {
    const fullUrl = url.startsWith('http') ? url : `https://${url}`;
    window.electronAPI.openExternalLink(fullUrl);
  };

  const handleSaveProject = async () => {
    try {
      await window.electronAPI.updateProject({
        id: project.id,
        title: editedTitle,
        description: editedDescription
      });
      setIsEditingProject(false);
      if (onUpdateProject) {
        await onUpdateProject();
      }
      window.location.reload(); // Reload to show updated project
    } catch (error) {
      console.error('Error updating project:', error);
      alert('Error updating project');
    }
  };

  const handleCancelEdit = () => {
    setEditedTitle(project.title);
    setEditedDescription(project.description || '');
    setIsEditingProject(false);
  };

  const handleDeleteProject = () => {
    if (window.confirm(`Are you sure you want to delete the project "${project.title}"? This will also delete all ${projectTasks.length} associated tasks.`)) {
      onDeleteProject(project.id);
      onBack();
    }
  };

  return (
    <div className="project-detail-view">
      <div className="project-detail-header">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft size={20} /> Back to Projects
        </button>
        <div className="header-actions">
          <button className="edit-project-btn" onClick={() => setIsEditingProject(!isEditingProject)}>
            <Edit2 size={18} /> Edit Project
          </button>
          <button className="delete-project-btn" onClick={handleDeleteProject}>
            <Trash2 size={18} /> Delete Project
          </button>
        </div>
      </div>

      <div className="project-info">
        {isEditingProject ? (
          <div className="project-edit-form">
            <input
              type="text"
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              className="project-title-input"
              placeholder="Project title"
            />
            <textarea
              value={editedDescription}
              onChange={(e) => setEditedDescription(e.target.value)}
              className="project-description-input"
              placeholder="Project description"
              rows="3"
            />
            <div className="edit-actions">
              <button className="save-project-btn" onClick={handleSaveProject}>
                <Save size={16} /> Save
              </button>
              <button className="cancel-project-btn" onClick={handleCancelEdit}>
                <X size={16} /> Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <h2 className="project-detail-title">{project.title}</h2>
            {project.description ? (
              <p className="project-detail-description">{project.description}</p>
            ) : (
              <p className="project-detail-description empty">No description</p>
            )}
          </>
        )}
        <div className="project-detail-stats">
          <span>{projectTasks.length} total tasks</span>
          <span>•</span>
          <span>{activeTasks.length} active</span>
          <span>•</span>
          <span>{completedTasks.length} completed</span>
        </div>
      </div>

      <div className="project-content">
        {/* Tasks Section */}
        <div className="project-section">
          <h3 className="section-title">📋 Tasks ({projectTasks.length})</h3>
          <div className="section-content">
            {projectTasks.length === 0 ? (
              <p className="empty-section">No tasks in this project</p>
            ) : (
              projectTasks.map(task => (
                <div key={task.id} className={`project-task-item ${task.completed ? 'completed' : ''}`}>
                  <button 
                    className="status-btn-inline"
                    onClick={() => handleToggleComplete(task.id, task.completed)}
                  >
                    {task.completed ? (
                      <CheckCircle2 size={18} className="status-icon completed-icon" />
                    ) : (
                      <Circle size={18} className="status-icon" />
                    )}
                  </button>
                  
                  <div className="task-item-content">
                    <h4 className="task-item-title">{task.title}</h4>
                    {task.description && (
                      <p className="task-item-description">{task.description}</p>
                    )}
                  </div>
                  
                  {!task.completed && (
                    <div className="task-item-actions">
                      <button 
                        className="task-item-btn"
                        onClick={() => onTaskUpdate(task)}
                        title="Edit"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        className="task-item-btn delete"
                        onClick={() => handleDeleteTask(task.id)}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Documents Section */}
        <div className="project-section">
          <h3 className="section-title">📄 Documents ({allDocuments.length})</h3>
          <div className="section-content">
            {allDocuments.length === 0 ? (
              <p className="empty-section">No documents in this project</p>
            ) : (
              allDocuments.map((doc, index) => (
                <div key={index} className="link-item-row" onClick={() => openLink(doc.text)}>
                  <FileText size={18} className="link-icon" />
                  <div className="link-info">
                    <span className="link-url">{doc.text}</span>
                    <span className="link-source">From: {doc.taskTitle}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Links Section */}
        <div className="project-section">
          <h3 className="section-title">🔗 Links ({allLinks.length})</h3>
          <div className="section-content">
            {allLinks.length === 0 ? (
              <p className="empty-section">No links in this project</p>
            ) : (
              allLinks.map((link, index) => (
                <div key={index} className="link-item-row" onClick={() => openLink(link.text)}>
                  <LinkIcon size={18} className="link-icon" />
                  <div className="link-info">
                    <span className="link-url">{link.text}</span>
                    <span className="link-source">From: {link.taskTitle}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProjectDetailView;
