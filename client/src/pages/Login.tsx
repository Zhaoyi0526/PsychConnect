import ErrorBoundary from "@/components/ErrorBoundary";
import LoginWrapper from "./auth/LoginWrapper";

const Login = () => {
  return (
    <ErrorBoundary>
      <LoginWrapper />
    </ErrorBoundary>
  );
};

export default Login;