import { useState } from 'react';
import { parseApiError } from '../../api/client.js';
import { useToast } from '../../components/Toast.jsx';
import { Button, ConfirmDialog, Icon, PageHeader } from '../../components/ui/index.js';
import { formatDate, slotLabel } from '../../lib/format.js';
import { ReadingsHistory } from './ReadingsHistory.jsx';
import { useReadingDialog } from './useReadingDialog.jsx';
import { useReadingMutations } from './useReadings.js';

export default function ReadingsPage() {
  const { openCreate, openEdit, dialog } = useReadingDialog();
  const { remove } = useReadingMutations();
  const [toDelete, setToDelete] = useState(null);
  const notify = useToast();

  const confirmDelete = () =>
    remove.mutate(toDelete.id, {
      onSuccess: () => notify('Reading deleted'),
      onError: (err) => notify(parseApiError(err).message, 'error'),
      onSettled: () => setToDelete(null),
    });

  const addButton = (
    <Button onClick={() => openCreate()}>
      <Icon name="plus" size={16} /> Add reading
    </Button>
  );

  return (
    <>
      <PageHeader title="Readings" description="Every glucose reading you have logged." actions={addButton} />

      <ReadingsHistory onEdit={openEdit} onDelete={setToDelete} emptyAction={addButton} title="All readings" />

      {dialog}
      {toDelete && (
        <ConfirmDialog
          title="Delete reading?"
          message={`The ${slotLabel(toDelete.slot)} reading of ${toDelete.value} mg/dl on ${formatDate(toDelete.date)} will be removed.`}
          loading={remove.isPending}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}
