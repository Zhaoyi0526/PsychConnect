import ErrorBoundary from "@/components/ErrorBoundary";
import RegisterWrapper from "./auth/RegisterWrapper";

const Register = () => {
  return (
    <ErrorBoundary>
      <RegisterWrapper />
    </ErrorBoundary>
  );
};

export default Register;