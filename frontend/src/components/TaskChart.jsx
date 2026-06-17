import React from "react";

function TaskChart({ tasks }) {
  const todoCount = tasks.filter((t) => t.status === "ToDo").length;
  const inProgressCount = tasks.filter((t) => t.status === "InProgress").length;
  const doneCount = tasks.filter((t) => t.status === "Done").length;
  const totalCount = tasks.length;

  const donePercent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  // SVG parameters for donut chart
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (donePercent / 100) * circumference;

  return (
    <div className="chart-container" data-testid="task-chart">
      <h3 className="chart-title">Task Distribution</h3>
      <div className="chart-layout">
        <div className="radial-progress">
          <svg width="120" height="120" viewBox="0 0 100 100">
            {/* Background Circle */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="transparent"
              stroke="rgba(255, 255, 255, 0.05)"
              strokeWidth="8"
            />
            {/* Progress Circle */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="transparent"
              stroke="var(--color-done)"
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform="rotate(-90 50 50)"
              style={{ transition: "stroke-dashoffset 0.5s ease" }}
              data-testid="radial-progress-bar"
            />
          </svg>
          <div className="radial-progress-label">
            <div className="radial-percent" data-testid="radial-percent">{donePercent}%</div>
            <div className="radial-text">Done</div>
          </div>
        </div>

        <div className="chart-legend">
          <div className="legend-item" data-testid="legend-todo">
            <div className="legend-info">
              <span className="legend-dot todo"></span>
              <span className="legend-label">To Do</span>
            </div>
            <span className="legend-value">{todoCount}</span>
          </div>

          <div className="legend-item" data-testid="legend-inprogress">
            <div className="legend-info">
              <span className="legend-dot inprogress"></span>
              <span className="legend-label">In Progress</span>
            </div>
            <span className="legend-value">{inProgressCount}</span>
          </div>

          <div className="legend-item" data-testid="legend-done">
            <div className="legend-info">
              <span className="legend-dot done"></span>
              <span className="legend-label">Done</span>
            </div>
            <span className="legend-value">{doneCount}</span>
          </div>

          <div className="legend-item" style={{ borderTop: "1px solid rgba(255, 255, 255, 0.05)", paddingTop: "0.5rem" }}>
            <span className="legend-label">Total Tasks</span>
            <span className="legend-value" data-testid="legend-total">{totalCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TaskChart;
