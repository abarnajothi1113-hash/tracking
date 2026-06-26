import AuthForm from "../components/AuthForm";

export default function AdminLogin() {
  return (
    <AuthForm
      role="admin"
      title="Admin Portal"
      subtitle="Manage SmartBus operations"
    />
  );
}
