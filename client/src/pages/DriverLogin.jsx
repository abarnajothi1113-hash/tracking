import AuthForm from "../components/AuthForm";

export default function DriverLogin() {
  return (
    <AuthForm
      role="driver"
      title="Driver Portal"
      subtitle="Sign in with your Driver ID"
      useDriverId
    />
  );
}
