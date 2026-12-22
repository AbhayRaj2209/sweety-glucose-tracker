import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ReadingForm } from './ReadingForm.jsx';

const TODAY = '2026-10-15';

function setup(props = {}) {
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  const user = userEvent.setup();
  render(<ReadingForm today={TODAY} onSubmit={onSubmit} {...props} />);

  const fields = {
    date: screen.getByLabelText('Date'),
    slot: screen.getByLabelText('Time slot'),
    value: screen.getByLabelText('Glucose value'),
    submit: screen.getByRole('button', { name: /save reading/i }),
  };
  return { user, onSubmit, ...fields };
}

describe('<ReadingForm />', () => {
  it('asks for a glucose value when it is empty', async () => {
    const { user, slot, submit, onSubmit } = setup();
    await user.selectOptions(slot, 'after_lunch');
    await user.click(submit);

    expect(await screen.findByText('Please enter a glucose value.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects values outside 40–600 mg/dl', async () => {
    const { user, slot, value, submit, onSubmit } = setup();
    await user.selectOptions(slot, 'after_lunch');
    await user.type(value, '601');
    await user.click(submit);

    expect(await screen.findByText('Value must be between 40 and 600 mg/dl.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects a date in the future', async () => {
    const { user, date, slot, value, submit } = setup();
    await user.clear(date);
    await user.type(date, '2026-10-16');
    await user.selectOptions(slot, 'morning_fasting');
    await user.type(value, '110');
    await user.click(submit);

    expect(await screen.findByText('Date cannot be in the future.')).toBeInTheDocument();
  });

  it('requires a time slot', async () => {
    const { user, value, submit } = setup();
    await user.type(value, '110');
    await user.click(submit);
    expect(await screen.findByText('Please choose a time slot.')).toBeInTheDocument();
  });

  it('submits a valid reading with a numeric value', async () => {
    const { user, slot, value, submit, onSubmit } = setup();
    await user.selectOptions(slot, 'after_breakfast');
    await user.type(value, '145');
    await user.click(submit);

    expect(onSubmit).toHaveBeenCalledWith({ date: TODAY, slot: 'after_breakfast', value: 145 });
  });

  it('shows the API error when the slot is already taken', async () => {
    const message = 'You already have an After lunch reading for this date.';
    const onSubmit = vi.fn().mockRejectedValue({
      response: { data: { error: { message, fields: { slot: message } } } },
    });
    const { user, slot, value, submit } = setup({ onSubmit });

    await user.selectOptions(slot, 'after_lunch');
    await user.type(value, '150');
    await user.click(submit);

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(slot).toHaveAttribute('aria-invalid', 'true');
  });

  it('shows a day-limit error from the API at form level', async () => {
    const message = 'You can add only 4 readings per day.';
    const onSubmit = vi.fn().mockRejectedValue({ response: { data: { error: { message } } } });
    const { user, slot, value, submit } = setup({ onSubmit });

    await user.selectOptions(slot, 'after_dinner');
    await user.type(value, '150');
    await user.click(submit);

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });

  it('pre-fills values when editing', () => {
    render(
      <ReadingForm
        today={TODAY}
        onSubmit={vi.fn()}
        initialValues={{ id: 1, date: '2026-10-10', slot: 'after_dinner', value: 132 }}
      />,
    );
    expect(screen.getByLabelText('Date')).toHaveValue('2026-10-10');
    expect(screen.getByLabelText('Time slot')).toHaveValue('after_dinner');
    expect(screen.getByLabelText('Glucose value')).toHaveValue(132);
  });
});
