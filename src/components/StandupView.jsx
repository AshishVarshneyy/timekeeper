import React, { useState, useEffect } from 'react';
import { Presentation, Calendar as CalendarIcon, Sparkles } from 'lucide-react';
import './StandupView.css';

function StandupView({ tasks }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedTasks, setSelectedTasks] = useState([]);

  useEffect(() => {
    // Set default to last 7 days
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    setEndDate(today.toISOString().split('T')[0]);
    setStartDate(weekAgo.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    filterTasksByDateRange();
  }, [tasks, startDate, endDate]);

  const filterTasksByDateRange = () => {
    if (!startDate || !endDate) {
      setSelectedTasks([]);
      return;
    }

    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + 'T23:59:59');

    const filtered = tasks.filter(task => {
      const taskDate = new Date(task.created_at);
      return taskDate >= start && taskDate <= end;
    });

    setSelectedTasks(filtered);
  };

  const getStatusText = (task) => {
    if (task.completed) return 'Completed ✅';
    return 'In Progress 🔄';
  };

  return (
    <div className="standup-view">
      <div className="standup-header">
        <div className="standup-title-section">
          <Presentation size={32} className="standup-icon" />
          <h2 className="standup-title">Standup Report</h2>
        </div>
        <p className="standup-subtitle">Generate AI-powered standup reports from your tasks</p>
      </div>

      <div className="date-range-selector">
        <div className="date-input-group">
          <label htmlFor="start-date">
            <CalendarIcon size={16} />
            From Date
          </label>
          <input
            type="date"
            id="start-date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="date-input"
          />
        </div>

        <span className="date-separator">→</span>

        <div className="date-input-group">
          <label htmlFor="end-date">
            <CalendarIcon size={16} />
            To Date
          </label>
          <input
            type="date"
            id="end-date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="date-input"
          />
        </div>

        <div className="tasks-count-badge">
          {selectedTasks.length} {selectedTasks.length === 1 ? 'task' : 'tasks'} found
        </div>
      </div>

      <div className="standup-content">
        <div className="tasks-preview-section">
          <h3 className="section-header">
            📋 Tasks in Selected Range
          </h3>
          
          {selectedTasks.length === 0 ? (
            <div className="empty-standup">
              <p>No tasks found in the selected date range</p>
            </div>
          ) : (
            <div className="tasks-preview-list">
              {selectedTasks.map(task => (
                <div key={task.id} className="standup-task-item">
                  <div className="standup-task-header">
                    <h4 className="standup-task-title">{task.title}</h4>
                    <span className={`status-badge ${task.completed ? 'completed' : 'active'}`}>
                      {getStatusText(task)}
                    </span>
                  </div>
                  
                  {task.project_title && (
                    <div className="standup-meta-item">
                      <strong>Project:</strong> {task.project_title}
                    </div>
                  )}
                  
                  {task.description && (
                    <div className="standup-meta-item">
                      <strong>Description:</strong> {task.description}
                    </div>
                  )}
                  
                  {task.working_notes && (
                    <div className="standup-meta-item">
                      <strong>Working Notes:</strong>
                      <pre className="standup-notes">{task.working_notes}</pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="ai-generation-section">
          <div className="coming-soon-card">
            <Sparkles size={48} className="ai-icon" />
            <h3>AI Standup Generation</h3>
            <p>Coming Soon!</p>
            <div className="feature-description">
              This feature will analyze your tasks and generate a professional standup report using AI.
              You'll be able to export it and share with your team.
            </div>
            <button className="coming-soon-btn" disabled>
              <Sparkles size={18} />
              Generate Standup Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StandupView;
