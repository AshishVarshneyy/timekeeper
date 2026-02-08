import React from 'react';
import { Target, Calendar } from 'lucide-react';
import './PendingTasksView.css';

function PendingTasksView({ tasks, onTaskUpdate, onTasksChange }) {
  const pendingTasks = tasks.filter(t => !t.completed && !t.is_idea && !t.is_backlog);

  const handlePickForToday = async (taskId) => {
    try {
      const result = await window.electronAPI.pickTaskForToday(taskId);
      if (result.success) {
        alert('✅ ' + result.message);
        if (onTasksChange) {
          await onTasksChange();
        }
      } else {
        alert('⚠️ ' + result.message);
      }
    } catch (error) {
      console.error('Error picking task:', error);
      alert('Error picking task for today');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="pending-tasks-view">
      <div className="pending-header">
        <h2 className="pending-title">Pending Tasks</h2>
        <div className="pending-count">
          {pendingTasks.length} active {pendingTasks.length === 1 ? 'task' : 'tasks'}
        </div>
      </div>

      <div className="pending-list">
        {pendingTasks.length === 0 ? (
          <div className="empty-pending">
            <Target size={64} className="empty-icon" />
            <h3>No Pending Tasks</h3>
            <p>All tasks are completed! 🎉</p>
          </div>
        ) : (
          pendingTasks.map(task => (
            <div key={task.id} className="pending-task-card">
              <div className="pending-task-header">
                <div className="pending-task-info">
                  <h4 className="pending-task-title">{task.title}</h4>
                  {task.project_title && (
                    <span className="pending-task-project">{task.project_title}</span>
                  )}
                </div>
                <button 
                  className="pick-btn"
                  onClick={() => handlePickForToday(task.id)}
                  title="Pick this task for today"
                >
                  <Target size={18} />
                  Pick for Today
                </button>
              </div>

              {task.description && (
                <p className="pending-task-description">{task.description}</p>
              )}

              <div className="pending-task-meta">
                <span className="meta-item">
                  📅 Created: {formatDate(task.created_at)}
                </span>
                {task.picked_count > 0 && (
                  <>
                    <span className="separator">•</span>
                    <span className="meta-item picked">
                      🎯 Picked: {task.picked_count} {task.picked_count === 1 ? 'time' : 'times'}
                    </span>
                    {task.last_picked_date && (
                      <>
                        <span className="separator">•</span>
                        <span className="meta-item">
                          Last: {formatDate(task.last_picked_date)}
                        </span>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default PendingTasksView;
