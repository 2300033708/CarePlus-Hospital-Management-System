
import React, { useEffect, useState } from "react";
import {
    UserCircle,
    Phone,
    Mail,
    MapPin,
    CalendarDays,
    HeartPulse,
    ShieldCheck,
    Clock,
    RefreshCw
} from "lucide-react";

import api from "../services/api";

function PatientDashboard() {
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchPatientRecord = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/patients/my-record");

            if (response.data.linked) {
                setPatient(response.data.patient);
            } else {
                setPatient(null);
            }

        } catch (err) {
            setPatient(null);

            setError(
                err.response?.data?.message ||
                "Unable to load your patient record."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPatientRecord();
    }, []);

    if (loading) {
        return (
            <div className="patient-dashboard-loading">
                <RefreshCw className="loading-icon" size={28} />
                <p>Loading your patient information...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="patient-dashboard">
                <div className="patient-dashboard-error">
                    <h2>Unable to load your record</h2>
                    <p>{error}</p>

                    <button onClick={fetchPatientRecord}>
                        <RefreshCw size={16} />
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (!patient) {
        return (
            <div className="patient-dashboard">
                <div className="patient-welcome">
                    <div>
                        <span className="patient-eyebrow">
                            PATIENT PORTAL
                        </span>

                        <h1>Welcome to Your Dashboard</h1>

                        <p>
                            Your personal healthcare information will
                            appear here once your hospital record is linked.
                        </p>
                    </div>

                    <div className="patient-welcome-icon">
                        <HeartPulse size={42} />
                    </div>
                </div>

                <div className="patient-pending-card">
                    <div className="patient-pending-icon">
                        <Clock size={30} />
                    </div>

                    <h2>Patient Record Verification Pending</h2>

                    <p>
                        Your login account is active, but your hospital
                        patient record has not been linked yet.
                    </p>

                    <p>
                        Please contact the hospital reception desk.
                        An authorized administrator will verify your
                        details and link your record.
                    </p>

                    <button onClick={fetchPatientRecord}>
                        <RefreshCw size={16} />
                        Refresh Status
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="patient-dashboard">

            <div className="patient-welcome">
                <div>
                    <span className="patient-eyebrow">
                        PATIENT PORTAL
                    </span>

                    <h1>
                        Welcome, {patient.name}
                    </h1>

                    <p>
                        View your registered information and
                        manage your healthcare journey.
                    </p>
                </div>

                <div className="patient-welcome-icon">
                    <HeartPulse size={42} />
                </div>
            </div>

            <div className="patient-status-card">
                <div className="patient-status-icon">
                    <ShieldCheck size={25} />
                </div>

                <div>
                    <h3>Patient Record Linked</h3>
                    <p>
                        Your hospital record is successfully connected
                        to your login account.
                    </p>
                </div>

                <span className="patient-status-badge">
                    Verified Link
                </span>
            </div>

            <div className="patient-profile-heading">
                <div>
                    <h2>My Personal Information</h2>
                    <p>Your registered hospital details</p>
                </div>
            </div>

            <div className="patient-profile-card">

                <div className="patient-profile-header">
                    <div className="patient-avatar">
                        <UserCircle size={42} />
                    </div>

                    <div>
                        <h2>{patient.name}</h2>
                        <p>Patient ID: {patient._id}</p>
                    </div>
                </div>

                <div className="patient-information-grid">

                    <div className="patient-information-item">
                        <span>
                            <CalendarDays size={18} />
                            Age
                        </span>
                        <strong>{patient.age} years</strong>
                    </div>

                    <div className="patient-information-item">
                        <span>
                            <UserCircle size={18} />
                            Gender
                        </span>
                        <strong>{patient.gender}</strong>
                    </div>

                    <div className="patient-information-item">
                        <span>
                            <Phone size={18} />
                            Phone Number
                        </span>
                        <strong>{patient.phone}</strong>
                    </div>

                    <div className="patient-information-item">
                        <span>
                            <Mail size={18} />
                            Email Address
                        </span>
                        <strong>{patient.email || "Not provided"}</strong>
                    </div>

                    <div className="patient-information-item">
                        <span>
                            <MapPin size={18} />
                            Address
                        </span>
                        <strong>{patient.address || "Not provided"}</strong>
                    </div>

                    <div className="patient-information-item">
                        <span>
                            <HeartPulse size={18} />
                            Health Concern
                        </span>
                        <strong>{patient.disease || "Not specified"}</strong>
                    </div>

                </div>
            </div>

            <div className="patient-dashboard-note">
                <ShieldCheck size={20} />
                <p>
                    Your patient information is available through
                    your authenticated account. Contact the hospital
                    if any registered details need correction.
                </p>
            </div>

        </div>
    );
}

export default PatientDashboard;
