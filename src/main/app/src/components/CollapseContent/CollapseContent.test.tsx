import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';

import { CollapseContent } from './index';

vi.mock('react-use', () => ({
  useMeasure: () => [() => {}, { height: 200 }],
}));

test('clips content after closing and restores overflow when reopened', async () => {
  const children = <button>Editor toolbar</button>;
  const { container, rerender } = render(
    <CollapseContent open>{children}</CollapseContent>
  );
  const content = container.firstElementChild;

  expect(content).toHaveStyle({ overflow: 'visible', pointerEvents: 'auto' });

  rerender(<CollapseContent open={false}>{children}</CollapseContent>);

  expect(content).toHaveStyle({ pointerEvents: 'none' });
  await waitFor(() => {
    expect(content).toHaveStyle({
      maxHeight: '0px',
      opacity: '0',
      overflow: 'hidden',
    });
  });

  rerender(<CollapseContent open>{children}</CollapseContent>);

  await waitFor(() => {
    expect(content).toHaveStyle({
      maxHeight: '200px',
      opacity: '1',
      overflow: 'visible',
      pointerEvents: 'auto',
    });
  });
});

test('preserves child state when closed and reopened', () => {
  const children = <input aria-label="Description" defaultValue="" />;
  const { rerender } = render(
    <CollapseContent open>{children}</CollapseContent>
  );
  const input = screen.getByRole('textbox', { name: 'Description' });
  fireEvent.change(input, { target: { value: 'Unsaved description' } });

  rerender(<CollapseContent open={false}>{children}</CollapseContent>);
  rerender(<CollapseContent open>{children}</CollapseContent>);

  expect(screen.getByRole('textbox', { name: 'Description' })).toBe(input);
  expect(input).toHaveValue('Unsaved description');
});
