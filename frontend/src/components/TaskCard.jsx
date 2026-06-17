import React from "react";

function TaskCard({ task, onEdit, onDelete, onDragStart }) {
  const formattedDate = task.createdAt 
    ? new Date(task.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }) 
    : "";

  return (
    <div
      className="task-card"
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      data-testid={`task-card-${task.id}`}
    >
      <div className="task-header">
        <h3 className="task-title">{task.title}</h3>
        <div className="task-actions">
          <button
            className="action-btn"
            onClick={() => onEdit(task)}
            title="Edit Task"
            data-testid={`edit-task-${task.id}`}
          >
            ✏️
          </button>
          <button
            className="action-btn delete"
            onClick={() => onDelete(task.id)}
            title="Delete Task"
            data-testid={`delete-task-${task.id}`}
          >
            🗑️
          </button>
        </div>
      </div>

      {task.description && <p className="task-desc">{task.description}</p>}

      <div className="task-badges">
        <span className={`badge badge-priority-${task.priority?.toLowerCase() || "low"}`}>
          {task.priority || "Low"}
        </span>
        <span className={`badge badge-category-${task.category?.toLowerCase() || "feature"}`}>
          {task.category || "Feature"}
        </span>
      </div>

      {task.attachments && task.attachments.length > 0 && (
        <div className="task-attachments">
          {task.attachments.map((file, idx) => {
            const isImage = file.type?.startsWith("image/") || file.url?.startsWith("data:image/");
            return (
              <div key={idx} className="file-preview-item">
                {isImage ? (
                  <img
                    src={file.url}
                    alt={file.name}
                    className="attachment-preview"
                    data-testid="attachment-image"
                  />
                ) : (
                  <a
                    href={file.url}
                    download={file.name}
                    className="attachment-file-link"
                    data-testid="attachment-file"
                  >
                    📎 {file.name}
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="task-footer">
        <span>{formattedDate}</span>
      </div>
    </div>
  );
}

export default TaskCard;
