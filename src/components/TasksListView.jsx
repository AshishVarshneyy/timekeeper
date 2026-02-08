import React, { useState, useEffect } from 'react';
import { Search, Edit2, Trash2, CheckCircle2, Circle } from 'lucide-react';
import './TasksListView.css';

function TasksListView({ tasks, projects, onTaskUpdate, onTaskDelete, onTasksChange }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredTasks, setFilteredTasks] = useState([]);

  useEffect(() => {
    filterTasks();
  }, [tasks, searchQuery]);

  const filterTasks = () => {
    if (!searchQuery.trim()) {
      setFilteredTasks(tasks);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = tasks.filter(task => 
      task.title.toLowerCase().includes(query) ||
      task.description?.toLowerCase().includes(query) ||
      task.project_title?.toLowerCase().includes(query)
    );
    setFilteredTasks(filtered);
  };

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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="tasks-list-view">
      <div className="tasks-list-header">
        <h2 className="tasks-list-title">All Tasks</h2>
        <div className="tasks-stats">
          <span className="stat-item">
            Total: <strong>{tasks.length}</strong>
          </span>
          <span className="stat-item">
            Completed: <strong>{tasks.filter(t => t.completed).length}</strong>
          </span>
          <span className="stat-item">
            Active: <strong>{tasks.filter(t => !t.completed).length}</strong>
          </span>
        </div>
      </div>

      <div className="search-container">
        <Search size={20} className="search-icon" />
        <input
          type="text"
          placeholder="Search tasks by title, description, or project..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
        {searchQuery && (
          <button className="clear-search" onClick={() => setSearchQuery('')}>
            ✕
          </button>
        )}
      </div>

      <div className="tasks-table">
        {filteredTasks.length === 0 ? (
          <div className="empty-list">
            <p>📋 {searchQuery ? 'No tasks match your search' : 'No tasks yet'}</p>
          </div>
        ) : (
          filteredTasks.map(task => (
            <div key={task.id} className={`task-row ${task.completed ? 'completed' : ''}`}>
              <div className="task-row-main">
                <button 
                  className="status-btn"
                  onClick={() => handleToggleComplete(task.id, task.completed)}
                  title={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
                >
                  {task.completed ? (
                    <CheckCircle2 size={20} className="status-icon completed-icon" />
                  ) : (
                    <Circle size={20} className="status-icon" />
                  )}
                </button>
                
                <div className="task-row-content">
                  <h4 className="task-row-title">{task.title}</h4>
                  <div className="task-row-meta">
                    {task.project_title && (
                      <span className="task-row-project">{task.project_title}</span>
                    )}
                    <span className="task-row-date">📅 {formatDate(task.created_at)}</span>
                    <span className={`task-row-status ${task.completed ? 'status-completed' : 'status-active'}`}>
                      {task.completed ? '✓ Completed' : '○ Active'}
                    </span>
                  </div>
                </div>
                
                {!task.completed && (
                  <div className="task-row-actions">
                    <button 
                      className="task-row-btn edit-btn"
                      onClick={() => onTaskUpdate(task)}
                      title="Edit task"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      className="task-row-btn delete-btn"
                      onClick={() => handleDeleteTask(task.id)}
                      title="Delete task"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default TasksListView;
