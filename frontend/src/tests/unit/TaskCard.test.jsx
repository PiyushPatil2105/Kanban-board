import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import React from "react";
import TaskCard from "../../components/TaskCard";

describe("TaskCard Component", () => {
  const mockTask = {
    id: "task-123",
    title: "Implement Auth Flow",
    description: "Create OAuth integration with Google",
    priority: "High",
    category: "Feature",
    createdAt: "2026-06-15T00:00:00.000Z",
    attachments: [
      {
        name: "architecture_diagram.png",
        type: "image/png",
        url: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      },
      {
        name: "config.json",
        type: "application/json",
        url: "http://localhost:3000/config.json",
      },
    ],
  };

  const mockOnEdit = vi.fn();
  const mockOnDelete = vi.fn();
  const mockOnDragStart = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("renders task title, description, and badges", () => {
    render(
      <TaskCard
        task={mockTask}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onDragStart={mockOnDragStart}
      />
    );

    expect(screen.getByText("Implement Auth Flow")).toBeInTheDocument();
    expect(screen.getByText("Create OAuth integration with Google")).toBeInTheDocument();
    expect(screen.getByText("High")).toBeInTheDocument();
    expect(screen.getByText("Feature")).toBeInTheDocument();
  });

  test("renders attachments correctly (image preview vs file link)", () => {
    render(
      <TaskCard
        task={mockTask}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onDragStart={mockOnDragStart}
      />
    );

    // Image preview
    const image = screen.getByTestId("attachment-image");
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute("src", mockTask.attachments[0].url);

    // File link
    const fileLink = screen.getByTestId("attachment-file");
    expect(fileLink).toBeInTheDocument();
    expect(fileLink).toHaveAttribute("href", mockTask.attachments[1].url);
    expect(fileLink).toHaveTextContent("📎 config.json");
  });

  test("triggers onEdit callback when Edit button is clicked", () => {
    render(
      <TaskCard
        task={mockTask}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onDragStart={mockOnDragStart}
      />
    );

    const editBtn = screen.getByTestId(`edit-task-${mockTask.id}`);
    fireEvent.click(editBtn);

    expect(mockOnEdit).toHaveBeenCalledTimes(1);
    expect(mockOnEdit).toHaveBeenCalledWith(mockTask);
  });

  test("triggers onDelete callback when Delete button is clicked", () => {
    render(
      <TaskCard
        task={mockTask}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onDragStart={mockOnDragStart}
      />
    );

    const deleteBtn = screen.getByTestId(`delete-task-${mockTask.id}`);
    fireEvent.click(deleteBtn);

    expect(mockOnDelete).toHaveBeenCalledTimes(1);
    expect(mockOnDelete).toHaveBeenCalledWith(mockTask.id);
  });
});
