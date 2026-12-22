import { MESSAGES } from '@sweety/shared';
import { useState } from 'react';
import { parseApiError } from '../../api/client.js';
import { useToast } from '../../components/Toast.jsx';
import { Alert, Button, Card, ConfirmDialog, EmptyState, Field, Input, Loading, PageHeader } from '../../components/ui/index.js';
import { useForm } from '../../hooks/useForm.js';
import { formatDate } from '../../lib/format.js';
import { useCareTeam, useCareTeamMutations } from './useCare.js';

const validateEmail = ({ email }) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ? { valid: true, errors: {} }
    : { valid: false, errors: { email: MESSAGES.EMAIL_INVALID } };

export default function CareTeamPage() {
  const { data, isPending } = useCareTeam();
  const { share, revoke } = useCareTeamMutations();
  const [toRemove, setToRemove] = useState(null);
  const notify = useToast();
  const { values, setValues, errors, formError, submitting, onChange, submit } = useForm({ email: '' });

  const onSubmit = (e) => {
    e.preventDefault();
    submit(validateEmail, async ({ email }) => {
      const { data: doctor } = await share.mutateAsync(email.trim());
      setValues({ email: '' });
      notify(`${doctor.name} can now see your reports`);
    });
  };

  const confirmRemove = () =>
    revoke.mutate(toRemove.id, {
      onSuccess: () => notify('Access removed'),
      onError: (err) => notify(parseApiError(err).message, 'error'),
      onSettled: () => setToRemove(null),
    });

  return (
    <>
      <PageHeader
        title="Care team"
        description="Doctors you add here get read-only access to your readings and reports. You can remove access at any time."
      />

      <div className="grid grid--sidebar">
        <Card title="Your doctors" bodyless>
          {isPending ? (
            <Loading />
          ) : data.data.length === 0 ? (
            <EmptyState icon="users" title="No doctors yet">
              Add your doctor by the email they used to sign up for Sweety.
            </EmptyState>
          ) : (
            <ul className="list">
              {data.data.map((doc) => (
                <li key={doc.id} className="list__item">
                  <div>
                    <div style={{ fontWeight: 560 }}>{doc.name}</div>
                    <div className="subtle">
                      {doc.email} · since {formatDate(doc.sharedAt.slice(0, 10))}
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => setToRemove(doc)}>
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Add a doctor">
          <form className="form" onSubmit={onSubmit} noValidate>
            <Alert>{formError}</Alert>
            <Field label="Doctor's email" error={errors.email}>
              <Input name="email" type="email" placeholder="doctor@example.com" value={values.email} onChange={onChange} />
            </Field>
            <Button type="submit" loading={submitting}>
              Share my reports
            </Button>
          </form>
        </Card>
      </div>

      {toRemove && (
        <ConfirmDialog
          title="Remove access?"
          message={`${toRemove.name} will no longer be able to see your readings and reports.`}
          confirmLabel="Remove"
          loading={revoke.isPending}
          onConfirm={confirmRemove}
          onCancel={() => setToRemove(null)}
        />
      )}
    </>
  );
}
