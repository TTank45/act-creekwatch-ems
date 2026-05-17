import { Navigate } from "react-router-dom";

function ProtectedRoute({
  children,
  allowedRole,
}) {
  const user = JSON.parse(
    localStorage.getItem("user")
  );
const logUnauthorizedAccess = async (
  username,
  attemptedRole
) => {
  try {
    await fetch(
      "http://localhost:5000/api/security/log",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          event: "UNAUTHORIZED_ACCESS",
          username,
          attemptedRole,
        }),
      }
    );
  } catch (error) {
    console.error(
      "Security logging failed",
      error
    );
  }
};
  // NOT LOGGED IN
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // ROLE CHECK
  if (allowedRole) {
    const allowedRoles = Array.isArray(
      allowedRole
    )
      ? allowedRole
      : [allowedRole];

    if (!allowedRoles.includes(user.role)) {

  logUnauthorizedAccess(
    user.username,
    allowedRoles.join(", ")
  );

  return <Navigate to="/" replace />;
}
  }

  return children;
}

export default ProtectedRoute;