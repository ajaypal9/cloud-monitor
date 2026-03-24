import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ConfigTable from '../components/shared/ConfigTable.jsx';
import { columnRenderers } from '../components/shared/ConfigTable.jsx';

// ── columnRenderers unit tests ────────────────────────────────────────────────

describe('columnRenderers', () => {
  it('text renderer returns em-dash for null/undefined', () => {
    const { container } = render(<>{columnRenderers.text(null)}</>);
    expect(container.textContent).toBe('—');
  });

  it('text renderer returns value as string', () => {
    const { container } = render(<>{columnRenderers.text('INC-0001')}</>);
    expect(container.textContent).toBe('INC-0001');
  });

  it('link renderer calls onRowClick when clicked', () => {
    const onClick = vi.fn();
    const { container } = render(<>{columnRenderers.link('My incident', {}, onClick)}</>);
    fireEvent.click(container.firstChild);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('chip renderer renders a chip element', () => {
    const { container } = render(<>{columnRenderers.chip('Auth Service')}</>);
    expect(container.textContent).toContain('Auth Service');
  });

  it('badge renderer renders the severity label', () => {
    const { container } = render(<>{columnRenderers.badge('critical')}</>);
    expect(container.textContent).toContain('Critical');
  });

  it('statusChip renderer renders the status label', () => {
    const { container } = render(<>{columnRenderers.statusChip('open')}</>);
    expect(container.textContent).toContain('Open');
  });

  it('all required types are defined', () => {
    ['text', 'link', 'chip', 'badge', 'statusChip', 'relativeTime'].forEach((type) => {
      expect(typeof columnRenderers[type]).toBe('function');
    });
  });
});

// ── ConfigTable component tests ───────────────────────────────────────────────

const sampleColumns = [
  { id: 'id', label: 'ID', field: 'id', type: 'text', sortable: true, width: 80 },
  { id: 'title', label: 'Title', field: 'title', type: 'link', sortable: true, width: 200 },
  { id: 'status', label: 'Status', field: 'status', type: 'statusChip', sortable: false, width: 120 },
];

const sampleRows = [
  { id: 'INC-0001', title: 'First incident', status: 'open' },
  { id: 'INC-0002', title: 'Second incident', status: 'resolved' },
  { id: 'INC-0003', title: 'Third incident', status: 'acknowledged' },
];

describe('ConfigTable rendering', () => {
  it('renders all column headers', () => {
    render(<ConfigTable columns={sampleColumns} rows={sampleRows} />);
    expect(screen.getByText('ID')).toBeTruthy();
    expect(screen.getByText('Title')).toBeTruthy();
    expect(screen.getByText('Status')).toBeTruthy();
  });

  it('renders a row for each data item', () => {
    render(<ConfigTable columns={sampleColumns} rows={sampleRows} />);
    expect(screen.getByText('INC-0001')).toBeTruthy();
    expect(screen.getByText('INC-0002')).toBeTruthy();
    expect(screen.getByText('INC-0003')).toBeTruthy();
  });

  it('renders skeleton rows when loading=true', () => {
    const { container } = render(
      <ConfigTable columns={sampleColumns} rows={[]} loading={true} skeletonRows={3} />
    );
    // Skeletons render as span elements with MUI skeleton classes
    const skeletons = container.querySelectorAll('.MuiSkeleton-root');
    // 3 rows × 3 columns = 9 skeletons
    expect(skeletons.length).toBe(9);
  });

  it('shows empty state when rows is empty and no filters', () => {
    render(<ConfigTable columns={sampleColumns} rows={[]} hasFilters={false} />);
    expect(screen.getByText('No records found')).toBeTruthy();
    expect(screen.getByText(/All clear/i)).toBeTruthy();
  });

  it('shows filter-specific empty state when hasFilters=true', () => {
    render(<ConfigTable columns={sampleColumns} rows={[]} hasFilters={true} />);
    expect(screen.getByText('No results match your filters')).toBeTruthy();
    expect(screen.getByText(/adjusting or clearing/i)).toBeTruthy();
  });

  it('calls onRowClick with the correct row when a link cell is clicked', () => {
    const onRowClick = vi.fn();
    render(<ConfigTable columns={sampleColumns} rows={sampleRows} onRowClick={onRowClick} />);
    fireEvent.click(screen.getByText('First incident'));
    expect(onRowClick).toHaveBeenCalledTimes(1);
    expect(onRowClick).toHaveBeenCalledWith(sampleRows[0]);
  });
});

describe('ConfigTable sorting', () => {
  it('sorts rows ascending by the clicked column header', () => {
    render(<ConfigTable columns={sampleColumns} rows={sampleRows} />);
    fireEvent.click(screen.getByText('ID'));
    const cells = screen.getAllByText(/INC-000/);
    expect(cells[0].textContent).toBe('INC-0001');
    expect(cells[2].textContent).toBe('INC-0003');
  });

  it('reverses sort direction on second click of same header', () => {
    render(<ConfigTable columns={sampleColumns} rows={sampleRows} defaultSortId="id" defaultSortDir="asc" />);
    // Click once → desc
    fireEvent.click(screen.getByText('ID'));
    const cells = screen.getAllByText(/INC-000/);
    expect(cells[0].textContent).toBe('INC-0003');
  });

  it('does not sort non-sortable columns', () => {
    render(<ConfigTable columns={sampleColumns} rows={sampleRows} />);
    // Status column has sortable: false — no TableSortLabel rendered
    // Just verify clicking Status header doesn't throw
    const statusHeader = screen.getByText('Status');
    expect(() => fireEvent.click(statusHeader)).not.toThrow();
  });
});

describe('ConfigTable customRenderers', () => {
  it('uses customRenderer over default when type matches', () => {
    const customRenderers = {
      text: (value) => <span data-testid="custom">{value}-CUSTOM</span>,
    };
    render(
      <ConfigTable
        columns={sampleColumns}
        rows={sampleRows}
        customRenderers={customRenderers}
      />
    );
    const customs = screen.getAllByTestId('custom');
    // 3 rows × 1 text column (id) = 3
    expect(customs.length).toBe(3);
    expect(customs[0].textContent).toBe('INC-0001-CUSTOM');
  });
});
