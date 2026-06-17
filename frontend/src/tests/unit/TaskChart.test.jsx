import { render, screen } from "@testing-library/react";
import React from "react";
import TaskChart from "../../components/TaskChart";

describe("TaskChart Component", () => {
  test("renders zero stats correctly when task list is empty", () => {
    render(<TaskChart tasks={[]} />);

    expect(screen.getByTestId("radial-percent")).toHaveTextContent("0%");
    expect(screen.getByTestId("legend-todo")).toHaveTextContent("0");
    expect(screen.getByTestId("legend-inprogress")).toHaveTextContent("0");
    expect(screen.getByTestId("legend-done")).toHaveTextContent("0");
    expect(screen.getByTestId("legend-total")).toHaveTextContent("0");
  });

  test("calculates and displays correct status counts and done percentage", () => {
    const mockTasks = [
      { id: "1", status: "ToDo" },
      { id: "2", status: "ToDo" },
      { id: "3", status: "InProgress" },
      { id: "4", status: "Done" },
      { id: "5", status: "Done" },
    ];

    render(<TaskChart tasks={mockTasks} />);

    // Total tasks = 5. Done tasks = 2. Done % = (2 / 5) * 100 = 40%.
    expect(screen.getByTestId("radial-percent")).toHaveTextContent("40%");
    expect(screen.getByTestId("legend-todo")).toHaveTextContent("2");
    expect(screen.getByTestId("legend-inprogress")).toHaveTextContent("1");
    expect(screen.getByTestId("legend-done")).toHaveTextContent("2");
    expect(screen.getByTestId("legend-total")).toHaveTextContent("5");
  });
});
