const TZ_OFFSET = "+05:30";

export const todayLK = () => {
    return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
};

export const dateLK = (value) => {
    return new Date(value).toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
};

export const addDays = (ymd, n) => {
    const d = new Date(ymd + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
};

const toMin = (t) => {
    const parts = String(t).split(":");
    const h = Number(parts[0]);
    const m = Number(parts[1]);
    return h * 60 + m;
};

const hhmm = (min) => {
    const hours = String(Math.floor(min / 60)).padStart(2, "0");
    const minutes = String(min % 60).padStart(2, "0");
    return hours + ":" + minutes;
};

const iso = (date, min) => {
    return date + "T" + hhmm(min) + ":00" + TZ_OFFSET;
};

const weekdayOf = (date) => {
    return new Date(date + "T00:00:00Z").getUTCDay();
};

export const formatLK = (value) => {
    const shifted = new Date(new Date(value).getTime() + 5.5 * 60 * 60 * 1000);
    return shifted.toISOString().slice(0, 19) + TZ_OFFSET;
};

export const bookedKeyFor = (doctorId, slotStart) => {
    return doctorId + "|" + new Date(slotStart).toISOString();
};

export const doctorSlots = (doctor, availability, blockedDates, appointments, date) => {
    const today = todayLK();

    if (!doctor || !doctor.active || !date || date < today || date > addDays(today, 90)) {
        return [];
    }

    for (let i = 0; i < blockedDates.length; i++) {
        if (blockedDates[i].blockedOn === date) {
            return [];
        }
    }

    const now = Date.now();
    const seen = [];
    const out = [];
    const weekday = weekdayOf(date);

    for (let i = 0; i < availability.length; i++) {
        const a = availability[i];

        if (a.weekday !== weekday) {
            continue;
        }

        for (let m = toMin(a.startTime); m + a.slotMinutes <= toMin(a.endTime); m += a.slotMinutes) {
            const slot_start = iso(date, m);

            if (seen.includes(slot_start)) {
                continue;
            }

            seen.push(slot_start);

            const startTime = new Date(slot_start).getTime();
            let status = "available";

            if (startTime <= now) {
                status = "past";
            } else {
                for (let j = 0; j < appointments.length; j++) {
                    const ap = appointments[j];
                    if (ap.status !== "cancelled" && new Date(ap.slotStart).getTime() === startTime) {
                        status = "booked";
                    }
                }
            }

            out.push({
                slot_start: slot_start,
                slot_end: iso(date, m + a.slotMinutes),
                status: status,
            });
        }
    }

    out.sort((x, y) => new Date(x.slot_start) - new Date(y.slot_start));
    return out;
};

export const availableSlotEnd = (doctor, availability, blockedDates, appointments, slotStart) => {
    const date = dateLK(slotStart);
    const slots = doctorSlots(doctor, availability, blockedDates, appointments, date);

    for (let i = 0; i < slots.length; i++) {
        const s = slots[i];
        if (s.status === "available" && new Date(s.slot_start).getTime() === new Date(slotStart).getTime()) {
            return s.slot_end;
        }
    }

    return null;
};
