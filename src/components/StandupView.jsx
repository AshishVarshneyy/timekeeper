import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Presentation, Calendar as CalendarIcon, Sparkles, Copy, Download } from 'lucide-react';
import './StandupView.css';

function StandupView({ tasks }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedTasks, setSelectedTasks] = useState([]);
  const [apiKey, setApiKey] = useState('');
  const [generatedReport, setGeneratedReport] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    // Set default to last 7 days
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    setEndDate(today.toISOString().split('T')[0]);
    setStartDate(weekAgo.toISOString().split('T')[0]);
    
    // Load saved API key
    const savedKey = localStorage.getItem('anthropic_api_key');
    if (savedKey) {
      setApiKey(savedKey);
    }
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

  const handleGenerateReport = async () => {
    if (!apiKey.trim()) {
      alert('Please enter your Anthropic API key');
      return;
    }

    if (selectedTasks.length === 0) {
      alert('No tasks in the selected date range');
      return;
    }

    setIsGenerating(true);
    try {
      // Save API key for future use
      localStorage.setItem('anthropic_api_key', apiKey);
      
      const result = await window.electronAPI.generateStandup({
        tasks: selectedTasks,
        apiKey: apiKey
      });

      if (result.success) {
        setGeneratedReport(result.report);
      } else {
        alert('Error: ' + result.error);
      }
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Failed to generate standup report');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedReport);
    alert('✅ Report copied to clipboard!');
  };

  const downloadReport = () => {
    const blob = new Blob([generatedReport], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `standup-report-${new Date().toISOString().split('T')[0]}.md`;
    a.click();
    URL.revokeObjectURL(url);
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

      <div className="api-key-section">
        <label htmlFor="api-key">Anthropic API Key</label>
        <input
          type="password"
          id="api-key"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="sk-ant-..."
          className="api-key-input"
        />
        <p className="api-key-hint">
          Get your API key from <a href="#" onClick={(e) => { e.preventDefault(); window.electronAPI.openExternalLink('https://console.anthropic.com/'); }}>console.anthropic.com</a>
        </p>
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
          {!generatedReport ? (
            <div className="generation-card">
              <Sparkles size={48} className="ai-icon" />
              <h3>AI Standup Generation</h3>
              <p className="ai-description">
                Click the button below to generate a professional standup report using Claude AI.
              </p>
              <button 
                className="generate-btn" 
                onClick={handleGenerateReport}
                disabled={isGenerating || !apiKey || selectedTasks.length === 0}
              >
                {isGenerating ? (
                  <>
                    <Sparkles size={18} className="spinning" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Generate Standup Report
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="report-display">
              <div className="report-header">
                <h3>📝 Generated Report</h3>
                <div className="report-actions">
                  <button className="report-action-btn" onClick={copyToClipboard}>
                    <Copy size={16} /> Copy
                  </button>
                  <button className="report-action-btn" onClick={downloadReport}>
                    <Download size={16} /> Download
                  </button>
                  <button className="report-action-btn" onClick={() => setGeneratedReport('')}>
                    Regenerate
                  </button>
                </div>
              </div>
              <div className="report-content">
                <ReactMarkdown>{generatedReport}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default StandupView;
