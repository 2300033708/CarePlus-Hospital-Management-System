
const mongoose = require("mongoose");

const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const Notification = require("../models/Notification");

// Helper: Validate appointment time
const isValidTime = (time) => {
    if (typeof time !== "string") return false;

    const parts = time.split(":");

    if (parts.length !== 2) return false;

    const [hours, minutes] = parts.map(Number);

    return (
        Number.isInteger(hours) &&
        Number.isInteger(minutes) &&
        hours >= 0 &&
        hours <= 23 &&
        minutes >= 0 &&
        minutes <= 59
    );
};

// Helper: Parse appointment date
const parseAppointmentDate = (value) => {
    if (
        typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        const [year, month, day] = value.split("-").map(Number);

        const date = new Date(year, month - 1, day);

        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month - 1 ||
            date.getDate() !== day
        ) {
            return null;
        }

        return date;
    }

    const date = new Date(value);

    return isNaN(date.getTime()) ? null : date;
};

// Helper: Get start and end of appointment day
const getDayRange = (date) => {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    return { start, end };
};

// Helper: Combine date and time
const getAppointmentDateTime = (date, time) => {
    const [hours, minutes] = time.split(":").map(Number);

    const appointmentDateTime = new Date(date);

    appointmentDateTime.setHours(hours, minutes, 0, 0);

    return appointmentDateTime;
};

// Helper: Check whether appointment is in the future
const isFutureAppointment = (date, time) => {
    const appointmentDateTime = getAppointmentDateTime(
        date,
        time
    );

    return appointmentDateTime > new Date();
};

// Helper: Check doctor's available weekday
const isDoctorAvailableOnDate = (doctor, date) => {
    const weekdays = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
    ];

    const selectedDay = weekdays[new Date(date).getDay()];

    return (
        Array.isArray(doctor.availableDays) &&
        doctor.availableDays.includes(selectedDay)
    );
};

// Helper: Check whether a doctor's time slot is already booked
const isDoctorSlotBooked = async (
    doctorId,
    appointmentDate,
    appointmentTime,
    excludeAppointmentId = null
) => {
    const { start, end } = getDayRange(appointmentDate);

    const filter = {
        doctorId,
        appointmentTime,
        appointmentDate: {
            $gte: start,
            $lte: end
        },
        status: { $ne: "Cancelled" }
    };

    if (excludeAppointmentId) {
        filter._id = { $ne: excludeAppointmentId };
    }

    return await Appointment.findOne(filter);
};

// Helper: Format appointment date for notification
const formatAppointmentDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
};

// Helper: Create notifications for linked patient and doctor accounts
const createAppointmentNotifications = async (
    appointment,
    title,
    message,
    type
) => {
    try {
        const [patient, doctor] = await Promise.all([
            Patient.findById(appointment.patientId).select("userId"),
            Doctor.findById(appointment.doctorId).select("userId")
        ]);

        const recipientIds = [
            patient?.userId,
            doctor?.userId
        ]
            .filter(Boolean)
            .map((id) => id.toString());

        // Avoid duplicate notifications for the same user
        const uniqueRecipientIds = [...new Set(recipientIds)];

        if (uniqueRecipientIds.length === 0) {
            return;
        }

        const notifications = uniqueRecipientIds.map((userId) => ({
            userId,
            title,
            message,
            type,
            relatedAppointment: appointment._id
        }));

        await Notification.insertMany(notifications);

    } catch (error) {
        // Notification failure must not undo an appointment operation
        console.error(
            "Appointment notification error:",
            error.message
        );
    }
};


// 1. Add Appointment
const addAppointment = async (req, res) => {
    try {
        const {
            patientId,
            doctorId,
            appointmentDate,
            appointmentTime,
            reason
        } = req.body;

        let selectedPatient;

        // Patient books their own appointment
        if (req.user.role === "patient") {
            selectedPatient = await Patient.findOne({
                userId: req.user._id
            });

            if (!selectedPatient) {
                return res.status(404).json({
                    message: "Your hospital patient record is not linked."
                });
            }
        } else {
            if (!patientId || !mongoose.isValidObjectId(patientId)) {
                return res.status(400).json({
                    message: "Please select a valid patient."
                });
            }

            selectedPatient = await Patient.findById(patientId);
        }

        if (!selectedPatient) {
            return res.status(404).json({
                message: "Patient record not found."
            });
        }

        // Validate doctor
        if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
            return res.status(400).json({
                message: "Please select a valid doctor."
            });
        }

        const selectedDoctor = await Doctor.findById(doctorId);

        if (!selectedDoctor) {
            return res.status(404).json({
                message: "Doctor not found."
            });
        }

        // Validate appointment details
        if (
            !appointmentDate ||
            !appointmentTime ||
            typeof reason !== "string" ||
            !reason.trim()
        ) {
            return res.status(400).json({
                message: "Please provide all appointment details."
            });
        }

        const selectedDate = parseAppointmentDate(appointmentDate);

        if (!selectedDate) {
            return res.status(400).json({
                message: "Please provide a valid appointment date."
            });
        }

        const cleanTime = appointmentTime.trim();

        if (!isValidTime(cleanTime)) {
            return res.status(400).json({
                message: "Please provide a valid appointment time in HH:mm format."
            });
        }

        if (!isFutureAppointment(selectedDate, cleanTime)) {
            return res.status(400).json({
                message: "Please select a future appointment date and time."
            });
        }

        // Check doctor's available weekday
        if (!isDoctorAvailableOnDate(selectedDoctor, selectedDate)) {
            const selectedDay = selectedDate.toLocaleDateString(
                "en-US",
                { weekday: "long" }
            );

            return res.status(400).json({
                message: `Doctor is not available on ${selectedDay}. Please select one of the doctor's available days.`
            });
        }

        // Check whether this doctor already has an appointment
        const existingAppointment = await isDoctorSlotBooked(
            selectedDoctor._id,
            selectedDate,
            cleanTime
        );

        if (existingAppointment) {
            return res.status(409).json({
                message: "This doctor already has an appointment at the selected date and time. Please choose another time slot."
            });
        }

        // Create appointment
        const appointment = await Appointment.create({
            patientId: selectedPatient._id,
            doctorId: selectedDoctor._id,
            patientName: selectedPatient.name,
            doctorName: selectedDoctor.name,
            appointmentDate: selectedDate,
            appointmentTime: cleanTime,
            reason: reason.trim(),
            status: "Booked"
        });

        // Send notifications to linked accounts
        await createAppointmentNotifications(
            appointment,
            "Appointment Booked",
            `Your appointment with ${selectedDoctor.name} is booked for ${formatAppointmentDate(selectedDate)} at ${cleanTime}.`,
            "Appointment Booked"
        );

        const populatedAppointment = await Appointment.findById(
            appointment._id
        )
            .populate("patientId")
            .populate("doctorId");

        res.status(201).json({
            message: "Appointment booked successfully!",
            appointment: populatedAppointment
        });

    } catch (error) {
        console.error("Add appointment error:", error);

        res.status(500).json({
            message: "Unable to book appointment.",
            error: error.message
        });
    }
};


// 2. Get Appointments
const getAppointments = async (req, res) => {
    try {
        let filter = {};

        // Patient sees only their appointments
        if (req.user.role === "patient") {
            const patient = await Patient.findOne({
                userId: req.user._id
            });

            if (!patient) {
                return res.status(404).json({
                    message: "Your patient record is not linked."
                });
            }

            filter.patientId = patient._id;
        }

        // Doctor sees only their assigned appointments
        if (req.user.role === "doctor") {
            const doctor = await Doctor.findOne({
                userId: req.user._id
            });

            if (!doctor) {
                return res.status(404).json({
                    message: "Your doctor profile is not linked."
                });
            }

            filter.doctorId = doctor._id;
        }

        const appointments = await Appointment.find(filter)
            .populate("patientId")
            .populate("doctorId")
            .sort({
                appointmentDate: -1,
                createdAt: -1
            });

        res.status(200).json(appointments);

    } catch (error) {
        console.error("Get appointments error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};


// 3. Get Appointment By ID
const getAppointmentById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid appointment ID."
            });
        }

        const appointment = await Appointment.findById(req.params.id)
            .populate("patientId")
            .populate("doctorId");

        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found."
            });
        }

        // Patient can access only their own appointment
        if (req.user.role === "patient") {
            const patient = await Patient.findOne({
                userId: req.user._id
            });

            if (
                !patient ||
                appointment.patientId?._id.toString() !== patient._id.toString()
            ) {
                return res.status(403).json({
                    message: "You are not allowed to view this appointment."
                });
            }
        }

        // Doctor can access only their own appointment
        if (req.user.role === "doctor") {
            const doctor = await Doctor.findOne({
                userId: req.user._id
            });

            if (
                !doctor ||
                appointment.doctorId?._id.toString() !== doctor._id.toString()
            ) {
                return res.status(403).json({
                    message: "You are not allowed to view this appointment."
                });
            }
        }

        res.status(200).json(appointment);

    } catch (error) {
        console.error("Get appointment error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};


// 4. Update Appointment
const updateAppointment = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid appointment ID."
            });
        }

        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found."
            });
        }

        const allowedUpdates = [
            "appointmentDate",
            "appointmentTime",
            "reason",
            "status"
        ];

        const updates = {};

        allowedUpdates.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid appointment updates were provided."
            });
        }

        // Store previous values to identify notification events
        const previousStatus = appointment.status;
        const previousDate = new Date(appointment.appointmentDate);
        const previousTime = appointment.appointmentTime;

        // Validate date if supplied
        let updatedDate = new Date(appointment.appointmentDate);

        if (updates.appointmentDate !== undefined) {
            updatedDate = parseAppointmentDate(
                updates.appointmentDate
            );

            if (!updatedDate) {
                return res.status(400).json({
                    message: "Please provide a valid appointment date."
                });
            }
        }

        // Validate time if supplied
        let updatedTime = appointment.appointmentTime;

        if (updates.appointmentTime !== undefined) {
            if (
                typeof updates.appointmentTime !== "string" ||
                !isValidTime(updates.appointmentTime.trim())
            ) {
                return res.status(400).json({
                    message: "Please provide a valid appointment time in HH:mm format."
                });
            }

            updatedTime = updates.appointmentTime.trim();
        }

        // Validate reason if supplied
        if (updates.reason !== undefined) {
            if (
                typeof updates.reason !== "string" ||
                !updates.reason.trim()
            ) {
                return res.status(400).json({
                    message: "Appointment reason cannot be empty."
                });
            }

            updates.reason = updates.reason.trim();
        }

        // Validate status if supplied
        const allowedStatuses = [
            "Booked",
            "Completed",
            "Cancelled"
        ];

        if (
            updates.status !== undefined &&
            !allowedStatuses.includes(updates.status)
        ) {
            return res.status(400).json({
                message: "Invalid appointment status."
            });
        }

        const dateChanged =
            updates.appointmentDate !== undefined &&
            updatedDate.getTime() !== previousDate.getTime();

        const timeChanged =
            updates.appointmentTime !== undefined &&
            updatedTime !== previousTime;

        const isRebooking =
            previousStatus === "Cancelled" &&
            updates.status === "Booked";

        const willBeActive =
            updates.status !== undefined
                ? updates.status !== "Cancelled"
                : appointment.status !== "Cancelled";

        // A booking, rescheduling, or rebooking must be validated
        const requiresSchedulingValidation =
            willBeActive &&
            (
                dateChanged ||
                timeChanged ||
                isRebooking
            );

        if (requiresSchedulingValidation) {

            // Prevent past appointment dates and times
            if (!isFutureAppointment(updatedDate, updatedTime)) {
                return res.status(400).json({
                    message: "Appointments cannot be booked or rescheduled to a past date or time."
                });
            }

            // Find the doctor
            const doctor = await Doctor.findById(
                appointment.doctorId
            );

            if (!doctor) {
                return res.status(404).json({
                    message: "Doctor not found."
                });
            }

            // Check doctor's available weekday
            if (!isDoctorAvailableOnDate(doctor, updatedDate)) {
                const selectedDay = updatedDate.toLocaleDateString(
                    "en-US",
                    { weekday: "long" }
                );

                return res.status(400).json({
                    message: `Doctor is not available on ${selectedDay}. Please select another date.`
                });
            }

            // Check for another appointment in the same slot
            const existingAppointment = await isDoctorSlotBooked(
                appointment.doctorId,
                updatedDate,
                updatedTime,
                appointment._id
            );

            if (existingAppointment) {
                return res.status(409).json({
                    message: "This doctor already has another appointment at the selected date and time. Please choose another slot."
                });
            }
        }

        // Save changes
        appointment.set(updates);

        await appointment.save();

        // Identify which notification should be sent
        let notificationDetails = null;

        if (
            previousStatus !== "Cancelled" &&
            appointment.status === "Cancelled"
        ) {
            notificationDetails = {
                title: "Appointment Cancelled",
                message: `Your appointment scheduled for ${formatAppointmentDate(appointment.appointmentDate)} at ${appointment.appointmentTime} has been cancelled.`,
                type: "Appointment Cancelled"
            };
        } else if (
            previousStatus !== "Completed" &&
            appointment.status === "Completed"
        ) {
            notificationDetails = {
                title: "Appointment Completed",
                message: `Your appointment scheduled for ${formatAppointmentDate(appointment.appointmentDate)} has been marked as completed.`,
                type: "Appointment Completed"
            };
        } else if (
            isRebooking
        ) {
            notificationDetails = {
                title: "Appointment Booked",
                message: `Your appointment has been booked again for ${formatAppointmentDate(appointment.appointmentDate)} at ${appointment.appointmentTime}.`,
                type: "Appointment Booked"
            };
        } else if (
            appointment.status === "Booked" &&
            (dateChanged || timeChanged)
        ) {
            notificationDetails = {
                title: "Appointment Rescheduled",
                message: `Your appointment has been rescheduled to ${formatAppointmentDate(appointment.appointmentDate)} at ${appointment.appointmentTime}.`,
                type: "Appointment Rescheduled"
            };
        }

        // Create notifications without interrupting appointment updates
        if (notificationDetails) {
            await createAppointmentNotifications(
                appointment,
                notificationDetails.title,
                notificationDetails.message,
                notificationDetails.type
            );
        }

        const updatedAppointment = await Appointment.findById(
            appointment._id
        )
            .populate("patientId")
            .populate("doctorId");

        res.status(200).json({
            message: "Appointment updated successfully!",
            appointment: updatedAppointment
        });

    } catch (error) {
        console.error("Update appointment error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};


// 5. Delete Appointment
const deleteAppointment = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid appointment ID."
            });
        }

        const appointment = await Appointment.findByIdAndDelete(
            req.params.id
        );

        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found."
            });
        }

        res.status(200).json({
            message: "Appointment deleted successfully!"
        });

    } catch (error) {
        console.error("Delete appointment error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    addAppointment,
    getAppointments,
    getAppointmentById,
    updateAppointment,
    deleteAppointment
};
