import React, { useState } from 'react';
import { Lightbulb, Archive, Target, Filter } from 'lucide-react';
import './IdeasBacklogsView.css';

function IdeasBacklogsView({ tasks, onTasksChange }) {
  const [filterType, setFilterType] = useState('all'); // 'all', 'ideas', 'backlogs'
  
  const ideasAndBacklogs = tasks.filter(t => !t.completed && (t.is_idea || t.is_backlog));
  const ideas = tasks.filter(t => !t.completed && t.is_idea);
  const backlogs = tasks.filter(t => !t.completed && t.is_backlog);
  
  const getDisplayTasks = () => {
    if (filterType === 'ideas') return ideas;
    if (filterType === 'backlogs') return backlogs;
    return ideasAndBacklogs;
  };

  const handlePickForToday = async (taskId) => {
    try {
      const result = await window.electronAPI.pickTaskForToday(taskId);
      if (result.success) {
        alert('✅ ' + result.message);
        // Also update to remove idea/backlog flags
        const task = tasks.find(t => t.id === taskId);
        if (task) {
          await window.electronAPI.updateTask({
            ...task,
            is_idea: 0,
            is_backlog: 0
          });
        }
        if (onTasksChange) {
          await onTasksChange();
        }
      } else {
        alert('⚠️ ' + result.message);
      }
    } catch (error) {
      console.error('Error picking task:', error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const displayTasks = getDisplayTasks();

  return (
    <div className="ideas-backlogs-view">
      <div className="ideas-header">
        <h2 className="ideas-title">Ideas & Backlogs</h2>
        <div className="filter-buttons">
          <button 
            className={`filter-btn ${filterType === 'all' ? 'active' : ''}`}
            onClick={() => setFilterType('all')}
          >
            <Filter size={16} />
            All ({ideasAndBacklogs.length})
          </button>
          <button 
            className={`filter-btn ${filterType === 'ideas' ? 'active' : ''}`}
            onClick={() => setFilterType('ideas')}
          >
            <Lightbulb size={16} />
            Ideas ({ideas.length})
          </button>
          <button 
            className={`filter-btn ${filterType === 'backlogs' ? 'active' : ''}`}
            onClick={() => setFilterType('backlogs')}
          >
            <Archive size={16} />
            Backlogs ({backlogs.length})
          </button>
        </div>
      </div>

      <div className="ideas-content">
        <div className="workflow-info">
          <div className="workflow-step">
            <span className="step-icon">💡</span>
            <span>Idea/Backlog</span>
          </div>
          <span className="arrow">→</span>
          <div className="workflow-step">
            <span className="step-icon">🎯</span>
            <span>Pick for Today</span>
          </div>
          <span className="arrow">→</span>
          <div className="workflow-step">
            <span className="step-icon">📋</span>
            <span>Pending Task</span>
          </div>
          <span className="arrow">→</span>
          <div className="workflow-step">
            <span className="step-icon">✅</span>
            <span>Complete</span>
          </div>
        </div>

        <div className="ideas-list">
          {displayTasks.length === 0 ? (
            <div className="empty-ideas">
              {filterType === 'ideas' ? <Lightbulb size={64} /> : <Archive size={64} />}
              <h3>No {filterType === 'ideas' ? 'Ideas' : filterType === 'backlogs' ? 'Backlogs' : 'Items'}</h3>
              <p>Mark tasks as ideas or backlogs when creating them</p>
            </div>
          ) : (
            displayTasks.map(task => (
              <div key={task.id} className="idea-card">
                <div className="idea-header">
                  <div className="idea-badges">
                    {task.is_idea ? (
                      <span className="idea-badge">
                        <Lightbulb size={14} /> Idea
                      </span>
                    ) : null}
                    {task.is_backlog ? (
                      <span className="backlog-badge">
                        <Archive size={14} /> Backlog
                      </span>
                    ) : null}
                  </div>
                  <button 
                    className="pick-for-today-btn"
                    onClick={() => handlePickForToday(task.id)}
                  >
                    <Target size={16} />
                    Pick for Today
                  </button>
                </div>
                
                <h4 className="idea-title">{task.title}</h4>
                
                {task.project_title && (
                  <span className="idea-project">{task.project_title}</span>
                )}
                
                {task.description && (
                  <p className="idea-description">{task.description}</p>
                )}
                
                <div className="idea-meta">
                  <span>📅 Created: {formatDate(task.created_at)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default IdeasBacklogsView;
