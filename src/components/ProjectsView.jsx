import React, { useState } from 'react';
import { Plus, FolderKanban, Calendar, FileText } from 'lucide-react';
import './ProjectsView.css';

function ProjectsView({ projects, tasks, onCreateProject, onSelectProject }) {
  const getProjectStats = (projectId) => {
    const projectTasks = tasks.filter(t => t.project_id === projectId);
    const completedCount = projectTasks.filter(t => t.completed).length;
    const activeCount = projectTasks.length - completedCount;
    const docsCount = projectTasks.reduce((acc, t) => {
      const links = (t.links || '').split(',').filter(l => l.trim()).length;
      const docs = (t.document_links || '').split(',').filter(d => d.trim()).length;
      return acc + links + docs;
    }, 0);
    
    return { total: projectTasks.length, active: activeCount, completed: completedCount, docs: docsCount };
  };

  return (
    <div className="projects-view">
      <div className="projects-header">
        <h2 className="projects-title">Projects</h2>
        <button className="create-project-btn-large" onClick={onCreateProject}>
          <Plus size={20} /> New Project
        </button>
      </div>

      <div className="projects-grid">
        {projects.length === 0 ? (
          <div className="empty-projects-view">
            <FolderKanban size={64} className="empty-icon" />
            <h3>No Projects Yet</h3>
            <p>Create your first project to get started</p>
            <button className="create-first-project-btn" onClick={onCreateProject}>
              <Plus size={20} /> Create Project
            </button>
          </div>
        ) : (
          projects.map(project => {
            const stats = getProjectStats(project.id);
            return (
              <div 
                key={project.id} 
                className="project-card"
                onClick={() => onSelectProject(project)}
              >
                <div className="project-card-header">
                  <div className="project-icon">
                    <FolderKanban size={24} />
                  </div>
                  <h3 className="project-card-title">{project.title}</h3>
                </div>
                
                {project.description && (
                  <p className="project-card-description">{project.description}</p>
                )}
                
                <div className="project-stats">
                  <div className="stat-item">
                    <Calendar size={16} />
                    <span>{stats.total} tasks</span>
                  </div>
                  <div className="stat-item">
                    <FileText size={16} />
                    <span>{stats.docs} docs</span>
                  </div>
                </div>
                
                <div className="project-progress">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: stats.total > 0 ? `${(stats.completed / stats.total) * 100}%` : '0%' }}
                    ></div>
                  </div>
                  <span className="progress-text">
                    {stats.completed} / {stats.total} completed
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default ProjectsView;
