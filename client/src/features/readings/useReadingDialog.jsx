import { useCallback, useState } from 'react';
import { Modal } from '../../components/ui/index.js';
import { useToast } from '../../components/Toast.jsx';
import { ReadingForm } from './ReadingForm.jsx';
import { useReadingMutations } from './useReadings.js';

/**
 * Add/edit reading dialog shared by the dashboard and the readings page.
 * Returns `openCreate(defaults?)`, `openEdit(reading)` and the dialog element to render.
 */
export function useReadingDialog() {
  const [state, setState] = useState(null); // { mode: 'create' | 'edit', reading }
  const { create, update } = useReadingMutations();
  const notify = useToast();

  const close = useCallback(() => setState(null), []);
  const openCreate = useCallback((defaults = {}) => setState({ mode: 'create', reading: defaults }), []);
  const openEdit = useCallback((reading) => setState({ mode: 'edit', reading }), []);

  const handleSubmit = async (values) => {
    if (state.mode === 'edit') {
      await update.mutateAsync({ id: state.reading.id, ...values });
      notify('Reading updated');
    } else {
      await create.mutateAsync(values);
      notify('Reading added');
    }
    close();
  };

  const dialog = state && (
    <Modal title={state.mode === 'edit' ? 'Edit reading' : 'Add reading'} onClose={close}>
      <ReadingForm
        initialValues={state.reading}
        onSubmit={handleSubmit}
        onCancel={close}
        submitLabel={state.mode === 'edit' ? 'Save changes' : 'Add reading'}
      />
    </Modal>
  );

  return { openCreate, openEdit, dialog };
}
