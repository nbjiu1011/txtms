import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DataTable, RowLink, type DataTableColumn } from "./data-table";

interface Row {
  id: string;
  title: string;
}

function setup() {
  const onRowClick = vi.fn();
  const onAction = vi.fn();
  const columns: DataTableColumn<Row>[] = [
    { id: "id", name: "ID", width: "100px", cell: (r) => r.id },
    {
      id: "title",
      name: "제목",
      grow: 1,
      rowAction: true,
      cell: (r) => <RowLink onClick={() => onRowClick(r)}>{r.title}</RowLink>,
    },
    {
      id: "action",
      name: "작업",
      rowAction: true,
      cell: (r) => (
        <button type="button" onClick={() => onAction(r)}>
          재발급
        </button>
      ),
    },
  ];
  render(<DataTable label="목록" columns={columns} data={[{ id: "R1", title: "첫 요청" }]} onRowClick={onRowClick} />);
  const row = screen.getByRole("button", { name: "첫 요청" }).closest("tr") as HTMLElement;
  return { onRowClick, onAction, row };
}

afterEach(() => vi.restoreAllMocks());

describe("DataTable row click", () => {
  it("opens the row from anywhere in it, the empty space of the title cell included (QA_001)", () => {
    const { onRowClick, row } = setup();
    const [idCell, titleCell] = within(row).getAllByRole("cell");
    fireEvent.click(titleCell);
    expect(onRowClick).toHaveBeenCalledTimes(1);
    fireEvent.click(idCell);
    expect(onRowClick).toHaveBeenCalledTimes(2);
  });

  it("opens once from the title link and leaves other controls to themselves", () => {
    const { onRowClick, onAction, row } = setup();
    fireEvent.click(within(row).getByRole("button", { name: "첫 요청" }));
    expect(onRowClick).toHaveBeenCalledTimes(1);
    fireEvent.click(within(row).getByRole("button", { name: "재발급" }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it("does not open when a click ends a text selection", () => {
    const { onRowClick, row } = setup();
    vi.spyOn(window, "getSelection").mockReturnValue({ toString: () => "R1" } as Selection);
    fireEvent.click(within(row).getAllByRole("cell")[0]);
    expect(onRowClick).not.toHaveBeenCalled();
  });
});
