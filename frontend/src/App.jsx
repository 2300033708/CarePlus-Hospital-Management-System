
import React from "react";

import {
    Routes,
    Route,
    Navigate,
    Outlet,
    useLocation
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Doctors from "./pages/Doctors";
import Appointments from "./pages/Appointments";
import Consultation from "./pages/Consultation";
import PatientDashboard from "./pages/PatientDashboard";

import "./styles/App.css";

// Safely retrieve logged-in user
const getUser = () => {
    try {
        return JSON.parse(
            localStorage.getItem("user") || "null"
        );
    } catch (error) {
        console.error("User data error:", error);
        return null;
    }
};

// Dashboard path according to role
const getDashboardPath = (role) => {
    if (role === "patient") {
        return "/patient-dashboard";
    }

    if (
        ["admin", "doctor", "receptionist"].includes(role)
    ) {
        return "/";
    }

    return "/login";
};

// Check authentication
function ProtectedRoute() {
    const location = useLocation();

    const token = localStorage.getItem("token");
    const user = getUser();

    if (!token || !user || !user.role) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    return <Outlet />;
}

// Check user permissions
function RoleProtectedRoute({ allowedRoles }) {
    const user = getUser();

    if (
        !user ||
        !allowedRoles.includes(user.role)
    ) {
        return (
            <Navigate
                to={getDashboardPath(user?.role)}
                replace
            />
        );
    }

    return <Outlet />;
}

// Hospital layout
function HospitalLayout() {
    return (
        <div className="app-container">

            <Sidebar />

            <div className="main-content">

                <Navbar />

                <main className="page-content">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}

// Main application
function App() {
    const user = getUser();
    const token = localStorage.getItem("token");

    const isLoggedIn = Boolean(token && user?.role);

    return (
        <Routes>

            {/* PUBLIC ROUTES */}

            <Route
                path="/login"
                element={
                    isLoggedIn
                        ? (
                            <Navigate
                                to={getDashboardPath(user.role)}
                                replace
                            />
                        )
                        : <Login />
                }
            />

            <Route
                path="/register"
                element={
                    isLoggedIn
                        ? (
                            <Navigate
                                to={getDashboardPath(user.role)}
                                replace
                            />
                        )
                        : <Register />
                }
            />

            {/* PROTECTED ROUTES */}

            <Route element={<ProtectedRoute />}>

                <Route element={<HospitalLayout />}>

                    {/* ADMIN, DOCTOR AND RECEPTIONIST DASHBOARD */}

                    <Route
                        element={
                            <RoleProtectedRoute
                                allowedRoles={[
                                    "admin",
                                    "doctor",
                                    "receptionist"
                                ]}
                            />
                        }
                    >
                        <Route
                            path="/"
                            element={<Dashboard />}
                        />
                    </Route>

                    {/* PATIENT DASHBOARD */}

                    <Route
                        element={
                            <RoleProtectedRoute
                                allowedRoles={["patient"]}
                            />
                        }
                    >
                        <Route
                            path="/patient-dashboard"
                            element={<PatientDashboard />}
                        />
                    </Route>

                    {/* PATIENT MANAGEMENT */}

                    <Route
                        element={
                            <RoleProtectedRoute
                                allowedRoles={[
                                    "admin",
                                    "receptionist"
                                ]}
                            />
                        }
                    >
                        <Route
                            path="/patients"
                            element={<Patients />}
                        />
                    </Route>

                    {/* DOCTOR DIRECTORY */}

                    <Route
                        element={
                            <RoleProtectedRoute
                                allowedRoles={[
                                    "admin",
                                    "doctor",
                                    "receptionist",
                                    "patient"
                                ]}
                            />
                        }
                    >
                        <Route
                            path="/doctors"
                            element={<Doctors />}
                        />
                    </Route>

                    {/* APPOINTMENTS - ALL FOUR ROLES */}

                    <Route
                        element={
                            <RoleProtectedRoute
                                allowedRoles={[
                                    "admin",
                                    "doctor",
                                    "receptionist",
                                    "patient"
                                ]}
                            />
                        }
                    >
                        <Route
                            path="/appointments"
                            element={<Appointments />}
                        />
                    </Route>

                    {/* CONSULTATION */}

                    <Route
                        element={
                            <RoleProtectedRoute
                                allowedRoles={["admin"]}
                            />
                        }
                    >
                        <Route
                            path="/consultation"
                            element={<Consultation />}
                        />
                    </Route>

                </Route>

            </Route>

            {/* UNKNOWN ROUTES */}

            <Route
                path="*"
                element={
                    <Navigate
                        to={
                            isLoggedIn
                                ? getDashboardPath(user.role)
                                : "/login"
                        }
                        replace
                    />
                }
            />

        </Routes>
    );
}

export default App;
