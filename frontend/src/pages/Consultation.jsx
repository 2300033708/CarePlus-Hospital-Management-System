
import React, { useEffect, useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import api from "../services/api";

import {
    UserRound,
    Stethoscope,
    CalendarDays,
    Clock,
    Phone,
    Mail,
    Award,
    IndianRupee,
    FileDown,
    CheckCircle,
    ClipboardList,
    AlertCircle,
    RefreshCw
} from "lucide-react";

const initialForm = {
    doctorId: "",
    appointmentDate: "",
    appointmentTime: "",
    symptoms: "",
    reason: ""
};

function getTodayDate() {
    const today = new Date();

    return [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");
}

function Consultation() {
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);

    const [selectedPatient, setSelectedPatient] = useState(null);
    const [recommendedSpecialization, setRecommendedSpecialization] =
        useState("");

    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [bookedConsultation, setBookedConsultation] = useState(null);

    const [form, setForm] = useState(initialForm);

    const selectedDoctor = useMemo(
        () => doctors.find((doctor) => doctor._id === form.doctorId) || null,
        [doctors, form.doctorId]
    );

    useEffect(() => {
        loadConsultationData();
    }, []);

    const loadConsultationData = async () => {
        setLoading(true);
        setError("");

        try {
            const [patientResponse, doctorResponse] = await Promise.all([
                api.get("/patients"),
                api.get("/doctors")
            ]);

            const patientList = Array.isArray(patientResponse.data)
                ? patientResponse.data
                : patientResponse.data.patients ||
                  patientResponse.data.data ||
                  [];

            const doctorList = Array.isArray(doctorResponse.data)
                ? doctorResponse.data
                : doctorResponse.data.doctors ||
                  doctorResponse.data.data ||
                  [];

            setPatients(patientList);
            setDoctors(doctorList);

        } catch (error) {
            console.error("Consultation data loading error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load patients or doctors. Please refresh."
            );
        } finally {
            setLoading(false);
        }
    };

    const getSuggestedSpecialization = (condition) => {
        const disease = (condition || "").toLowerCase();

        if (/heart|cardiac/.test(disease)) return "Cardiology";
        if (/skin|rash|acne/.test(disease)) return "Dermatology";
        if (/brain|nerve|alzheimer|migraine/.test(disease)) return "Neurology";
        if (/bone|joint|arthritis|fracture/.test(disease)) return "Orthopedics";
        if (/stomach|digest|liver|gastric/.test(disease)) return "Gastroenterology";
        if (/eye|vision/.test(disease)) return "Ophthalmology";
        if (/kidney|urinary/.test(disease)) return "Nephrology";

        return "General Medicine";
    };

    const handlePatientChange = (e) => {
        const patient = patients.find(
            (item) => item._id === e.target.value
        );

        setSelectedPatient(patient || null);

        setRecommendedSpecialization(
            patient ? getSuggestedSpecialization(patient.disease) : ""
        );

        setForm(initialForm);
        setBookedConsultation(null);
        setError("");
        setSuccess("");
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
        setSuccess("");
    };

    const isSuggestedDoctor = (doctor) => {
        return (
            doctor.specialization?.toLowerCase() ===
            recommendedSpecialization.toLowerCase()
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!selectedPatient) {
            setError("Please select a registered patient.");
            return;
        }

        if (!selectedDoctor) {
            setError("Please select a doctor.");
            return;
        }

        if (!form.symptoms.trim()) {
            setError("Please enter the patient's symptoms.");
            return;
        }

        if (!form.appointmentDate || !form.appointmentTime) {
            setError("Please select an appointment date and time.");
            return;
        }

        if (form.appointmentDate < getTodayDate()) {
            setError("Please select today or a future appointment date.");
            return;
        }

        if (!form.reason.trim()) {
            setError("Please enter the consultation reason.");
            return;
        }

        if (selectedDoctor.availableDays?.length > 0) {
            const selectedDate = new Date(
                `${form.appointmentDate}T12:00:00`
            );

            const selectedDay = selectedDate.toLocaleDateString(
                "en-US",
                { weekday: "long" }
            );

            if (!selectedDoctor.availableDays.includes(selectedDay)) {
                setError(
                    `${selectedDoctor.name} is not available on ${selectedDay}. Please choose another date.`
                );
                return;
            }
        } else {
            setError(
                "The selected doctor has no available days configured."
            );
            return;
        }

        try {
            setBooking(true);

            const consultationData = {
                patientName: selectedPatient.name,
                doctorName: selectedDoctor.name,
                doctorSpecialization: selectedDoctor.specialization,
                doctorQualification: selectedDoctor.qualification,
                doctorExperience: selectedDoctor.experience,
                doctorPhone: selectedDoctor.phone,
                consultationFee: selectedDoctor.consultationFee,
                patientAge: selectedPatient.age,
                patientGender: selectedPatient.gender,
                patientPhone: selectedPatient.phone,
                patientEmail: selectedPatient.email || "",
                patientAddress: selectedPatient.address || "",
                patientCondition: selectedPatient.disease || "",
                recommendedSpecialization,
                appointmentDate: form.appointmentDate,
                appointmentTime: form.appointmentTime,
                symptoms: form.symptoms.trim(),
                reason: form.reason.trim(),
                status: "Booked",
                bookingDate: new Date().toLocaleDateString("en-IN")
            };

            // Send the actual MongoDB patient and doctor IDs.
            await api.post("/appointments", {
                patientId: selectedPatient._id,
                doctorId: selectedDoctor._id,
                appointmentDate: form.appointmentDate,
                appointmentTime: form.appointmentTime,
                reason: `Symptoms: ${form.symptoms.trim()}. Consultation: ${form.reason.trim()}`
            });

            setBookedConsultation(consultationData);

            setSuccess("Consultation booked successfully!");
            setForm(initialForm);

        } catch (error) {
            console.error("Consultation booking error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to book consultation. Please try again."
            );
        } finally {
            setBooking(false);
        }
    };

    const downloadConsultationPDF = () => {
        if (!bookedConsultation) return;

        const data = bookedConsultation;
        const pdf = new jsPDF();

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const margin = 20;
        const contentWidth = pageWidth - margin * 2;

        let y = 20;

        const checkPageSpace = (requiredHeight = 12) => {
            if (y + requiredHeight > pageHeight - 25) {
                pdf.addPage();
                y = 20;
            }
        };

        const addHeading = (heading) => {
            checkPageSpace(22);

            y += 5;

            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(13);
            pdf.setTextColor(30, 64, 120);

            pdf.text(heading, margin, y);

            y += 7;

            pdf.setDrawColor(200, 200, 200);
            pdf.line(margin, y, pageWidth - margin, y);

            y += 9;
        };

        const addField = (label, value) => {
            const labelWidth = 48;

            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(10);

            const lines = pdf.splitTextToSize(
                String(value || "Not provided"),
                contentWidth - labelWidth
            );

            const requiredHeight = Math.max(7, lines.length * 5);

            checkPageSpace(requiredHeight);

            pdf.setFont("helvetica", "bold");
            pdf.setTextColor(50, 50, 50);
            pdf.text(`${label}:`, margin, y);

            pdf.setFont("helvetica", "normal");
            pdf.setTextColor(65, 65, 65);
            pdf.text(lines, margin + labelWidth, y);

            y += requiredHeight;
        };

        // Hospital header
        pdf.setFillColor(23, 37, 84);
        pdf.rect(0, 0, pageWidth, 42, "F");

        pdf.setTextColor(255, 255, 255);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(18);

        pdf.text(
            "HOSPITAL MANAGEMENT SYSTEM",
            pageWidth / 2,
            17,
            { align: "center" }
        );

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(11);

        pdf.text(
            "PATIENT CONSULTATION FORM",
            pageWidth / 2,
            29,
            { align: "center" }
        );

        y = 55;

        addHeading("CONSULTATION INFORMATION");

        addField("Booking Date", data.bookingDate);
        addField("Appointment Date", data.appointmentDate);
        addField("Appointment Time", data.appointmentTime);
        addField("Status", data.status);

        addHeading("PATIENT DETAILS");

        addField("Patient Name", data.patientName);
        addField("Age", data.patientAge);
        addField("Gender", data.patientGender);
        addField("Phone", data.patientPhone);
        addField("Email", data.patientEmail);
        addField("Address", data.patientAddress);
        addField("Recorded Condition", data.patientCondition);

        addHeading("DOCTOR DETAILS");

        addField("Doctor Name", data.doctorName);
        addField("Specialization", data.doctorSpecialization);
        addField("Qualification", data.doctorQualification);
        addField("Experience", `${data.doctorExperience || 0} Years`);
        addField("Consultation Fee", `Rs. ${data.consultationFee || 0}`);
        addField("Suggested Specialty", data.recommendedSpecialization);

        addHeading("CONSULTATION DETAILS");

        addField("Patient Symptoms", data.symptoms);
        addField("Consultation Reason", data.reason);

        checkPageSpace(35);

        y += 8;

        pdf.setDrawColor(200, 200, 200);
        pdf.line(margin, y, pageWidth - margin, y);

        y += 9;

        pdf.setFont("helvetica", "italic");
        pdf.setFontSize(8);
        pdf.setTextColor(100, 100, 100);

        const footer =
            "This document records a booked consultation. It is not a medical diagnosis or prescription. Medical assessment and treatment decisions must be made by a qualified healthcare professional.";

        const footerLines = pdf.splitTextToSize(
            footer,
            contentWidth
        );

        pdf.text(footerLines, margin, y);

        const safeName = data.patientName.replace(/[^a-z0-9]/gi, "_");

        pdf.save(`Consultation_${safeName}.pdf`);
    };

    return (
        <div className="consultation-page">

            {/* Header */}

            <div className="consultation-header">
                <div>
                    <span className="consultation-eyebrow">
                        PATIENT SERVICES
                    </span>

                    <h1>Patient Consultation</h1>

                    <p>
                        Register a consultation by selecting a patient,
                        reviewing doctor details and booking an appointment.
                    </p>
                </div>

                <button
                    className="consultation-refresh-btn"
                    onClick={loadConsultationData}
                    disabled={loading}
                    type="button"
                >
                    <RefreshCw size={16} />
                    Refresh Data
                </button>
            </div>

            {/* Alerts */}

            {error && (
                <div className="consultation-alert error">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {success && (
                <div className="consultation-alert success">
                    <CheckCircle size={18} />
                    {success}
                </div>
            )}

            {/* Loading */}

            {loading ? (
                <div className="consultation-loading">
                    Loading patient and doctor information...
                </div>
            ) : (
                <div className="consultation-layout">

                    <div className="consultation-main-card">

                        {/* Patient Selection */}

                        <div className="consultation-section-heading">
                            <div className="consultation-step">01</div>

                            <div>
                                <h2>Select Patient</h2>
                                <p>Choose an existing registered patient.</p>
                            </div>
                        </div>

                        <div className="consultation-field">
                            <label>
                                <UserRound size={15} />
                                Registered Patient
                            </label>

                            <select
                                value={selectedPatient?._id || ""}
                                onChange={handlePatientChange}
                            >
                                <option value="">-- Select Patient --</option>

                                {patients.map((patient) => (
                                    <option
                                        key={patient._id}
                                        value={patient._id}
                                    >
                                        {patient.name} - {patient.phone}
                                    </option>
                                ))}
                            </select>

                            {patients.length === 0 && (
                                <p className="consultation-hint">
                                    No patients found. Register a patient
                                    in the Patients section first.
                                </p>
                            )}
                        </div>

                        {selectedPatient && (
                            <>
                                <div className="consultation-divider" />

                                {/* Patient Details */}

                                <div className="consultation-section-heading">
                                    <div className="consultation-step">02</div>

                                    <div>
                                        <h2>Patient Information</h2>
                                        <p>Review the selected patient details.</p>
                                    </div>
                                </div>

                                <div className="consultation-patient-card">

                                    <div className="consultation-patient-top">
                                        <div className="consultation-patient-avatar">
                                            <UserRound size={25} />
                                        </div>

                                        <div>
                                            <h3>{selectedPatient.name}</h3>
                                            <p>
                                                Patient ID: {selectedPatient._id?.slice(-6).toUpperCase()}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="consultation-info-grid">

                                        <div>
                                            <span>Age</span>
                                            <strong>{selectedPatient.age} Years</strong>
                                        </div>

                                        <div>
                                            <span>Gender</span>
                                            <strong>{selectedPatient.gender}</strong>
                                        </div>

                                        <div>
                                            <span>Phone</span>
                                            <strong>{selectedPatient.phone}</strong>
                                        </div>

                                        <div>
                                            <span>Email</span>
                                            <strong>{selectedPatient.email || "Not provided"}</strong>
                                        </div>

                                        <div>
                                            <span>Recorded Condition</span>
                                            <strong>{selectedPatient.disease || "Not provided"}</strong>
                                        </div>

                                        <div>
                                            <span>Address</span>
                                            <strong>{selectedPatient.address || "Not provided"}</strong>
                                        </div>

                                    </div>
                                </div>

                                {/* Specialization Recommendation */}

                                <div className="consultation-recommendation">

                                    <div className="recommendation-icon">
                                        <Stethoscope size={22} />
                                    </div>

                                    <div>
                                        <span>Suggested Specialization</span>

                                        <h3>{recommendedSpecialization}</h3>

                                        <p>
                                            This is a preliminary suggestion
                                            based on the recorded condition.
                                            A qualified doctor must confirm
                                            the appropriate specialist.
                                        </p>
                                    </div>

                                </div>

                                <div className="consultation-divider" />

                                {/* Consultation Form */}

                                <div className="consultation-section-heading">
                                    <div className="consultation-step">03</div>

                                    <div>
                                        <h2>Consultation Details</h2>
                                        <p>Enter symptoms and appointment details.</p>
                                    </div>
                                </div>

                                <form onSubmit={handleSubmit}>

                                    <div className="consultation-field">
                                        <label>
                                            <ClipboardList size={15} />
                                            Patient Symptoms
                                        </label>

                                        <textarea
                                            name="symptoms"
                                            rows="3"
                                            placeholder="Describe the symptoms reported by the patient..."
                                            value={form.symptoms}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="consultation-field">
                                        <label>
                                            <Stethoscope size={15} />
                                            Select Doctor
                                        </label>

                                        <select
                                            name="doctorId"
                                            value={form.doctorId}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">
                                                -- Select Doctor --
                                            </option>

                                            {doctors.map((doctor) => (
                                                <option
                                                    key={doctor._id}
                                                    value={doctor._id}
                                                >
                                                    {doctor.name} - {doctor.specialization}
                                                    {isSuggestedDoctor(doctor)
                                                        ? " (Suggested)"
                                                        : ""}
                                                </option>
                                            ))}
                                        </select>

                                        {doctors.length === 0 && (
                                            <p className="consultation-hint">
                                                No doctors found. Register a doctor
                                                in the Doctors section first.
                                            </p>
                                        )}
                                    </div>

                                    {selectedDoctor && (
                                        <div className="selected-doctor-card">

                                            <div className="selected-doctor-heading">
                                                <div className="selected-doctor-avatar">
                                                    <Stethoscope size={23} />
                                                </div>

                                                <div>
                                                    <h3>{selectedDoctor.name}</h3>
                                                    <span>
                                                        {selectedDoctor.specialization}
                                                    </span>
                                                </div>

                                                {isSuggestedDoctor(selectedDoctor) && (
                                                    <span className="suggested-doctor-tag">
                                                        Suggested
                                                    </span>
                                                )}
                                            </div>

                                            <div className="selected-doctor-details">

                                                <div>
                                                    <Award size={16} />
                                                    <span>{selectedDoctor.qualification}</span>
                                                </div>

                                                <div>
                                                    <UserRound size={16} />
                                                    <span>
                                                        {selectedDoctor.experience} Years Experience
                                                    </span>
                                                </div>

                                                <div>
                                                    <Phone size={16} />
                                                    <span>{selectedDoctor.phone}</span>
                                                </div>

                                                {selectedDoctor.email && (
                                                    <div>
                                                        <Mail size={16} />
                                                        <span>{selectedDoctor.email}</span>
                                                    </div>
                                                )}

                                                <div>
                                                    <IndianRupee size={16} />
                                                    <span>
                                                        Consultation Fee: ₹
                                                        {Number(
                                                            selectedDoctor.consultationFee || 0
                                                        ).toLocaleString("en-IN")}
                                                    </span>
                                                </div>

                                            </div>

                                            <div className="selected-doctor-days">
                                                <CalendarDays size={16} />

                                                <span>
                                                    Available:{" "}
                                                    {selectedDoctor.availableDays?.length
                                                        ? selectedDoctor.availableDays.join(", ")
                                                        : "Not specified"}
                                                </span>
                                            </div>

                                        </div>
                                    )}

                                    <div className="consultation-date-grid">

                                        <div className="consultation-field">
                                            <label>
                                                <CalendarDays size={15} />
                                                Appointment Date
                                            </label>

                                            <input
                                                type="date"
                                                name="appointmentDate"
                                                min={getTodayDate()}
                                                value={form.appointmentDate}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>

                                        <div className="consultation-field">
                                            <label>
                                                <Clock size={15} />
                                                Appointment Time
                                            </label>

                                            <input
                                                type="time"
                                                name="appointmentTime"
                                                value={form.appointmentTime}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>

                                    </div>

                                    <div className="consultation-field">
                                        <label>
                                            <ClipboardList size={15} />
                                            Consultation Reason
                                        </label>

                                        <textarea
                                            name="reason"
                                            rows="3"
                                            placeholder="Enter the reason for consultation..."
                                            value={form.reason}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="consultation-book-btn"
                                        disabled={
                                            booking ||
                                            doctors.length === 0 ||
                                            !selectedDoctor
                                        }
                                    >
                                        <CalendarDays size={18} />

                                        {booking
                                            ? "Booking Consultation..."
                                            : "Book Consultation"}
                                    </button>

                                </form>
                            </>
                        )}

                    </div>

                    {/* Booking Summary */}

                    <aside className="consultation-side-panel">

                        <div className="consultation-side-heading">
                            <ClipboardList size={20} />
                            <h2>Booking Summary</h2>
                        </div>

                        {!selectedPatient ? (
                            <div className="consultation-side-empty">
                                <UserRound size={30} />

                                <p>
                                    Select a patient to begin the consultation
                                    booking process.
                                </p>
                            </div>
                        ) : (
                            <div className="consultation-summary-content">

                                <div className="summary-item">
                                    <span>Patient</span>
                                    <strong>{selectedPatient.name}</strong>
                                </div>

                                <div className="summary-item">
                                    <span>Recorded Condition</span>
                                    <strong>
                                        {selectedPatient.disease || "Not provided"}
                                    </strong>
                                </div>

                                <div className="summary-item">
                                    <span>Suggested Specialty</span>
                                    <strong>{recommendedSpecialization}</strong>
                                </div>

                                <div className="summary-item">
                                    <span>Selected Doctor</span>
                                    <strong>
                                        {selectedDoctor?.name || "Not selected"}
                                    </strong>
                                </div>

                                <div className="summary-item">
                                    <span>Appointment Date</span>
                                    <strong>
                                        {form.appointmentDate || "Not selected"}
                                    </strong>
                                </div>

                                <div className="summary-item">
                                    <span>Appointment Time</span>
                                    <strong>
                                        {form.appointmentTime || "Not selected"}
                                    </strong>
                                </div>

                                {selectedDoctor && (
                                    <div className="summary-fee">
                                        <span>Consultation Fee</span>

                                        <strong>
                                            ₹{Number(
                                                selectedDoctor.consultationFee || 0
                                            ).toLocaleString("en-IN")}
                                        </strong>
                                    </div>
                                )}

                            </div>
                        )}

                        <div className="consultation-side-note">
                            <AlertCircle size={17} />

                            <p>
                                The suggested specialization is only a
                                preliminary guide, not a medical diagnosis.
                            </p>
                        </div>

                    </aside>

                </div>
            )}

            {/* Successful Booking and PDF */}

            {bookedConsultation && (
                <div className="consultation-booked-card">

                    <div className="consultation-booked-icon">
                        <CheckCircle size={27} />
                    </div>

                    <div className="consultation-booked-content">
                        <h2>Consultation Booked Successfully!</h2>

                        <p>
                            Appointment booked for {bookedConsultation.patientName}
                            {" "}with {bookedConsultation.doctorName}.
                            Your consultation form is ready to download.
                        </p>

                        <button
                            type="button"
                            className="consultation-download-btn"
                            onClick={downloadConsultationPDF}
                        >
                            <FileDown size={18} />
                            Download Consultation Form (PDF)
                        </button>
                    </div>

                </div>
            )}

            <div className="consultation-footer">
                Hospital Management System · Patient Consultation Services
            </div>

        </div>
    );
}

export default Consultation;
