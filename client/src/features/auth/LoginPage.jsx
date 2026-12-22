import { validateLogin } from '@sweety/shared';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Field, Input } from '../../components/ui/index.js';
import { useForm } from '../../hooks/useForm.js';
import { useAuth } from './AuthContext.jsx';
import { AuthLayout } from './AuthLayout.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { values, errors, formError, submitting, onChange, submit } = useForm({ email: '', password: '' });

  const onSubmit = (e) => {
    e.preventDefault();
    submit(validateLogin, async (vals) => {
      await login(vals);
      navigate(location.state?.from ?? '/', { replace: true });
    });
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see your readings and reports."
      footer={
        <>
          New to Sweety? <Link to="/register">Create an account</Link>
        </>
      }
    >
      <form className="form" onSubmit={onSubmit} noValidate>
        <Alert>{formError}</Alert>
        <Field label="Email" error={errors.email}>
          <Input name="email" type="email" autoComplete="email" value={values.email} onChange={onChange} />
        </Field>
        <Field label="Password" error={errors.password}>
          <Input
            name="password"
            type="password"
            autoComplete="current-password"
            value={values.password}
            onChange={onChange}
          />
        </Field>
        <Button type="submit" block loading={submitting}>
          Log in
        </Button>
      </form>
      <div className="demo-hint">
        Demo patient: <code>demo@sweety.app</code> / <code>Demo@1234</code>
        <br />
        Demo doctor: <code>doctor@sweety.app</code> / <code>Doctor@1234</code>
      </div>
    </AuthLayout>
  );
}
