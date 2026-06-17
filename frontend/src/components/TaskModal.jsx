import React, { useState, useEffect } from "react";

function TaskModal({ task, isOpen, onClose, onSave }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Low");
  const [category, setCategory] = useState("Feature");
  const [attachments, setAttachments] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (task) {
      setTitle(task.title || "");
      setDescription(task.description || "");
      setPriority(task.priority || "Low");
      setCategory(task.category || "Feature");
      setAttachments(task.attachments || []);
    } else {
      setTitle("");
      setDescription("");
      setPriority("Low");
      setCategory("Feature");
      setAttachments([]);
    }
    setError("");
  }, [task, isOpen]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Simple validation of file types if needed, otherwise read as DataURL
    const validFiles = files.filter(file => {
      const isValid = file.type.startsWith("image/") || file.type === "application/pdf" || file.type.startsWith("text/");
      if (!isValid) {
        setError("Unsupported file format. Please upload images, PDFs, or text files.");
      }
      return isValid;
    });

    if (validFiles.length === 0) return;
    setError("");

    const promises = validFiles.map((file) => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          resolve({
            name: file.name,
            type: file.type,
            url: reader.result, // base64 DataURL
          });
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(promises).then((newFiles) => {
      setAttachments((prev) => [...prev, ...newFiles]);
    });
  };

  const handleRemoveAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      priority,
      category,
      attachments,
      status: task ? task.status : "ToDo",
    };

    if (task) {
      payload.id = task.id;
    }

    onSave(payload);
    onClose();
  };

  return (
    <div className="modal-overlay" data-testid="task-modal">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">{task ? "Edit Task" : "Create Task"}</h2>
          <button className="action-btn" onClick={onClose} data-testid="close-modal" aria-label="Close dialog">
            ❌
          </button>
        </div>

        <form onSubmit={handleSubmit} data-testid="task-form">
          <div className="form-group" style={{ marginBottom: "1rem" }}>
            <label htmlFor="task-title">Title *</label>
            <input
              id="task-title"
              type="text"
              className="form-control"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
              data-testid="input-title"
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: "1rem" }}>
            <label htmlFor="task-desc">Description</label>
            <textarea
              id="task-desc"
              className="form-control"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter task description"
              data-testid="input-description"
            />
          </div>

          <div className="form-row" style={{ marginBottom: "1rem" }}>
            <div className="form-group">
              <label htmlFor="task-priority">Priority</label>
              <select
                id="task-priority"
                className="form-control"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                data-testid="select-priority"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="task-category">Category</label>
              <select
                id="task-category"
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                data-testid="select-category"
              >
                <option value="Bug">Bug</option>
                <option value="Feature">Feature</option>
                <option value="Enhancement">Enhancement</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: "1rem" }}>
            <label htmlFor="task-files">Attachments</label>
            <input
              id="task-files"
              type="file"
              className="form-control"
              multiple
              onChange={handleFileChange}
              data-testid="input-files"
            />
            {error && <p style={{ color: "#ef4444", fontSize: "0.8rem", marginTop: "0.2rem" }}>{error}</p>}

            <div className="file-upload-preview-container">
              {attachments.map((file, index) => (
                <div key={index} className="file-preview-item">
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    {file.type?.startsWith("image/") ? (
                      <img src={file.url} alt="" className="file-preview-thumbnail" />
                    ) : (
                      <span>📎</span>
                    )}
                    <span style={{ maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {file.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="action-btn delete"
                    onClick={() => handleRemoveAttachment(index)}
                    data-testid={`remove-file-${index}`}
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} data-testid="cancel-btn">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" data-testid="submit-btn">
              {task ? "Update Task" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskModal;
