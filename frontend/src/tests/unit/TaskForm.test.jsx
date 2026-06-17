import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import React from "react";
import TaskModal from "../../components/TaskModal";

describe("TaskModal (TaskForm) Component", () => {
  const mockOnClose = vi.fn();
  const mockOnSave = vi.fn();

  const mockTask = {
    id: "task-1",
    title: "Old Title",
    description: "Old Description",
    priority: "Medium",
    category: "Bug",
    status: "ToDo",
    attachments: [],
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("does not render when isOpen is false", () => {
    const { container } = render(
      <TaskModal isOpen={false} onClose={mockOnClose} onSave={mockOnSave} />
    );
    expect(container.firstChild).toBeNull();
  });

  test("renders empty fields in Create mode", () => {
    render(<TaskModal isOpen={true} onClose={mockOnClose} onSave={mockOnSave} />);

    expect(screen.getByRole("heading", { name: "Create Task" })).toBeInTheDocument();
    expect(screen.getByTestId("input-title")).toHaveValue("");
    expect(screen.getByTestId("input-description")).toHaveValue("");
    expect(screen.getByTestId("select-priority")).toHaveValue("Low");
    expect(screen.getByTestId("select-category")).toHaveValue("Feature");
  });

  test("prefills fields when a task is passed in Edit mode", () => {
    render(
      <TaskModal
        task={mockTask}
        isOpen={true}
        onClose={mockOnClose}
        onSave={mockOnSave}
      />
    );

    expect(screen.getByRole("heading", { name: "Edit Task" })).toBeInTheDocument();
    expect(screen.getByTestId("input-title")).toHaveValue("Old Title");
    expect(screen.getByTestId("input-description")).toHaveValue("Old Description");
    expect(screen.getByTestId("select-priority")).toHaveValue("Medium");
    expect(screen.getByTestId("select-category")).toHaveValue("Bug");
  });

  test("validates required title field", () => {
    render(<TaskModal isOpen={true} onClose={mockOnClose} onSave={mockOnSave} />);

    const form = screen.getByTestId("task-form");
    fireEvent.submit(form);

    expect(mockOnSave).not.toHaveBeenCalled();
  });

  test("triggers onSave and onClose when form is successfully submitted", () => {
    render(<TaskModal isOpen={true} onClose={mockOnClose} onSave={mockOnSave} />);

    const titleInput = screen.getByTestId("input-title");
    const descInput = screen.getByTestId("input-description");
    const prioritySelect = screen.getByTestId("select-priority");
    const categorySelect = screen.getByTestId("select-category");
    const form = screen.getByTestId("task-form");

    fireEvent.change(titleInput, { target: { value: "New Feature Task" } });
    fireEvent.change(descInput, { target: { value: "A new feature request description" } });
    fireEvent.change(prioritySelect, { target: { value: "High" } });
    fireEvent.change(categorySelect, { target: { value: "Feature" } });

    fireEvent.submit(form);

    expect(mockOnSave).toHaveBeenCalledTimes(1);
    expect(mockOnSave).toHaveBeenCalledWith({
      title: "New Feature Task",
      description: "A new feature request description",
      priority: "High",
      category: "Feature",
      status: "ToDo",
      attachments: [],
    });
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
