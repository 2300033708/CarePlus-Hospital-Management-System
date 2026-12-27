
import React, { useEffect, useState } from "react";

import {
    Bell,
    Search,
    UserCircle,
    LogOut,
    Check,
    CheckCheck,
    Trash2,
    CalendarDays,
    X
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Navbar() {
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showNotifications, setShowNotifications] = useState(false);
    const [loadingNotifications, setLoadingNotifications] = useState(false);

    // Safely retrieve logged-in user
    const getUser = () => {
        try {
            return JSON.parse(
                localStorage.getItem("user") || "null"
            );
        } catch (error) {
            console.error("Unable to read user data:", error);
            return null;
        }
    };

    const user = getUser();

    // Fetch notifications
    const fetchNotifications = async () => {
        if (!localStorage.getItem("token")) return;

        try {
            setLoadingNotifications(true);

            const response = await api.get("/notifications");

            setNotifications(response.data.notifications || []);
            setUnreadCount(response.data.unreadCount || 0);

        } catch (error) {
            console.error(
                "Unable to fetch notifications:",
                error.response?.data?.message || error.message
            );
        } finally {
            setLoadingNotifications(false);
        }
    };

    // Fetch notifications and refresh periodically
    useEffect(() => {
        fetchNotifications();

        const interval = setInterval(() => {
            fetchNotifications();
        }, 30000);

        return () => clearInterval(interval);
    }, []);

    // Mark one notification as read
    const markAsRead = async (id) => {
        try {
            await api.patch(`/notifications/${id}/read`);

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification._id === id
                        ? { ...notification, isRead: true }
                        : notification
                )
            );

            setUnreadCount((previous) =>
                Math.max(0, previous - 1)
            );

        } catch (error) {
            console.error(
                "Unable to mark notification as read:",
                error.response?.data?.message || error.message
            );
        }
    };

    // Mark all notifications as read
    const markAllAsRead = async () => {
        try {
            await api.patch("/notifications/read-all");

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    isRead: true
                }))
            );

            setUnreadCount(0);

        } catch (error) {
            console.error(
                "Unable to mark all notifications as read:",
                error.response?.data?.message || error.message
            );
        }
    };

    // Delete notification
    const deleteNotification = async (id) => {
        try {
            await api.delete(`/notifications/${id}`);

            setNotifications((previous) =>
                previous.filter(
                    (notification) => notification._id !== id
                )
            );

            const deletedNotification = notifications.find(
                (notification) => notification._id === id
            );

            if (deletedNotification && !deletedNotification.isRead) {
                setUnreadCount((previous) =>
                    Math.max(0, previous - 1)
                );
            }

        } catch (error) {
            console.error(
                "Unable to delete notification:",
                error.response?.data?.message || error.message
            );
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        alert("Logged out successfully!");

        navigate("/login", { replace: true });
    };

    // Format notification date
    const formatNotificationDate = (date) => {
        if (!date) return "";

        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <nav className="navbar">

            <div className="navbar-left">
                <h2>Hospital Management System</h2>
            </div>

            <div className="navbar-right">

                <div className="search-box">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search..."
                    />
                </div>

                {/* Notification Section */}
                <div className="notification-container">

                    <button
                        type="button"
                        className="notification-bell"
                        onClick={() => {
                            setShowNotifications((previous) => !previous);

                            if (!showNotifications) {
                                fetchNotifications();
                            }
                        }}
                        aria-label="Notifications"
                    >
                        <Bell size={22} />

                        {unreadCount > 0 && (
                            <span className="notification-count">
                                {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                        )}
                    </button>

                    {showNotifications && (
                        <div className="notification-dropdown">

                            <div className="notification-header">

                                <div>
                                    <h3>Notifications</h3>
                                    <span>
                                        {unreadCount} unread
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    className="notification-close"
                                    onClick={() =>
                                        setShowNotifications(false)
                                    }
                                >
                                    <X size={18} />
                                </button>

                            </div>

                            {unreadCount > 0 && (
                                <button
                                    type="button"
                                    className="mark-all-button"
                                    onClick={markAllAsRead}
                                >
                                    <CheckCheck size={15} />
                                    Mark all as read
                                </button>
                            )}

                            <div className="notification-list">

                                {loadingNotifications &&
                                    notifications.length === 0 && (
                                        <div className="notification-empty">
                                            Loading notifications...
                                        </div>
                                    )}

                                {!loadingNotifications &&
                                    notifications.length === 0 && (
                                        <div className="notification-empty">
                                            <Bell size={30} />
                                            <p>No notifications yet</p>
                                            <span>
                                                Appointment updates will appear here.
                                            </span>
                                        </div>
                                    )}

                                {notifications.map((notification) => (
                                    <div
                                        key={notification._id}
                                        className={`notification-item ${
                                            notification.isRead ? "read" : "unread"
                                        }`}
                                    >

                                        <div className="notification-item-icon">
                                            <CalendarDays size={19} />
                                        </div>

                                        <div className="notification-content">

                                            <h4>{notification.title}</h4>

                                            <p>{notification.message}</p>

                                            <span>
                                                {formatNotificationDate(
                                                    notification.createdAt
                                                )}
                                            </span>

                                            <div className="notification-actions">

                                                {!notification.isRead && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            markAsRead(notification._id)
                                                        }
                                                    >
                                                        <Check size={14} />
                                                        Mark read
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    className="notification-delete"
                                                    onClick={() =>
                                                        deleteNotification(
                                                            notification._id
                                                        )
                                                    }
                                                >
                                                    <Trash2 size={14} />
                                                    Delete
                                                </button>

                                            </div>

                                        </div>

                                    </div>
                                ))}

                            </div>

                        </div>
                    )}

                </div>

                {/* User Profile */}
                <div className="profile">
                    <UserCircle size={28} />
                    <span>{user?.name || "User"}</span>
                </div>

                {/* Logout */}
                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    <LogOut size={17} />
                    Logout
                </button>

            </div>

        </nav>
    );
}

export default Navbar;
