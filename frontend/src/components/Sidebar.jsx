
import React from "react";
import { NavLink } from "react-router-dom";

import {
    LayoutDashboard,
    Users,
    Stethoscope,
    CalendarDays,
    ClipboardList,
    HeartPulse,
    Hospital,
    UserCircle
} from "lucide-react";

function Sidebar() {
    let user = null;

    try {
        user = JSON.parse(
            localStorage.getItem("user") || "null"
        );
    } catch {
        user = null;
    }

    const role = user?.role || "";
    const userName = user?.name || "User";

    const menus = {
        admin: [
            {
                name: "Dashboard",
                path: "/",
                icon: LayoutDashboard
            },
            {
                name: "Patients",
                path: "/patients",
                icon: Users
            },
            {
                name: "Doctors",
                path: "/doctors",
                icon: Stethoscope
            },
            {
                name: "Appointments",
                path: "/appointments",
                icon: CalendarDays
            },
            {
                name: "Consultation",
                path: "/consultation",
                icon: ClipboardList
            }
        ],

        doctor: [
            {
                name: "Dashboard",
                path: "/",
                icon: LayoutDashboard
            },
            {
                name: "Doctors",
                path: "/doctors",
                icon: Stethoscope
            },
            {
                name: "Appointments",
                path: "/appointments",
                icon: CalendarDays
            }
        ],

        receptionist: [
            {
                name: "Dashboard",
                path: "/",
                icon: LayoutDashboard
            },
            {
                name: "Patients",
                path: "/patients",
                icon: Users
            },
            {
                name: "Doctors",
                path: "/doctors",
                icon: Stethoscope
            },
            {
                name: "Appointments",
                path: "/appointments",
                icon: CalendarDays
            }
        ],

        patient: [
            {
                name: "My Dashboard",
                path: "/patient-dashboard",
                icon: LayoutDashboard
            },
            {
                name: "Doctors",
                path: "/doctors",
                icon: Stethoscope
            },
            {
                name: "Appointments",
                path: "/appointments",
                icon: CalendarDays
            }
        ]
    };

    const currentMenu = menus[role] || [];

    return (
        <aside className="sidebar">

            {/* Hospital Logo */}
            <div className="sidebar-logo">
                <div className="sidebar-logo-icon">
                    <Hospital size={27} />
                </div>

                <div>
                    <h2>CarePlus</h2>
                    <span>Hospital Management</span>
                </div>
            </div>

            {/* Logged-in User */}
            <div className="sidebar-user">
                <div className="sidebar-user-icon">
                    <UserCircle size={29} />
                </div>

                <div className="sidebar-user-details">
                    <p>Welcome back</p>
                    <h3>{userName}</h3>

                    <span className="sidebar-role">
                        {role || "Guest"}
                    </span>
                </div>
            </div>

            {/* Navigation */}
            <div className="sidebar-menu">
                <p className="sidebar-section-title">
                    MAIN MENU
                </p>

                <nav>
                    {currentMenu.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/"}
                                className={({ isActive }) =>
                                    isActive
                                        ? "sidebar-link active"
                                        : "sidebar-link"
                                }
                            >
                                <Icon size={19} />
                                <span>{item.name}</span>
                            </NavLink>
                        );
                    })}
                </nav>
            </div>

            {/* Sidebar Footer */}
            <div className="sidebar-footer">
                <div className="sidebar-footer-icon">
                    <HeartPulse size={21} />
                </div>

                <p>CarePlus Healthcare</p>
                <span>Making Healthcare Better</span>
            </div>

        </aside>
    );
}

export default Sidebar;
