import { PASSWORD_MIN_LENGTH, ROLES, validateRegistration } from '@sweety/shared';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Field, Input } from '../../components/ui/index.js';
import { useForm } from '../../hooks/useForm.js';
import { useAuth } from './AuthContext.jsx';
import { AuthLayout } from './AuthLayout.jsx';

const ROLE_OPTIONS = [
  { value: ROLES.PATIENT, label: 'Patient' },
  { value: ROLES.DOCTOR, label: 'Doctor' },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { values, errors, formError, submitting, onChange, submit } = useForm({
    name: '',
    email: '',
    password: '',
    role: ROLES.PATIENT,
  });

  const onSubmit = (e) => {
    e.preventDefault();
    submit(validateRegistration, async (vals) => {
      await register(vals);
      navigate('/', { replace: true });
    });
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Track up to four glucose readings a day."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <form className="form" onSubmit={onSubmit} noValidate>
        <Alert>{formError}</Alert>

        <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="field__label" style={{ marginBottom: 6 }}>
            I am a
          </legend>
          <div className="segmented">
            {ROLE_OPTIONS.map((r) => (
              <label key={r.value}>
                <input type="radio" name="role" value={r.value} checked={values.role === r.value} onChange={onChange} />
                <span>{r.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <Field label="Full name" error={errors.name}>
          <Input name="name" autoComplete="name" value={values.name} onChange={onChange} />
        </Field>
        <Field label="Email" error={errors.email}>
          <Input name="email" type="email" autoComplete="email" value={values.email} onChange={onChange} />
        </Field>
        <Field label="Password" error={errors.password} hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}>
          <Input
            name="password"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={onChange}
          />
        </Field>
        <Button type="submit" block loading={submitting}>
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}
