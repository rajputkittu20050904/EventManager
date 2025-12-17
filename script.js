let events = [];

// Convert HH:MM to minutes
function timeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(":").map(Number);
    return hours * 60 + minutes;
}

// Convert minutes to HH:MM
function minutesToTime(minutes) {
    const hrs = String(Math.floor(minutes / 60)).padStart(2, '0');
    const mins = String(minutes % 60).padStart(2, '0');
    return `${hrs}:${mins}`;
}

// Add new event and auto-schedule
function addEvent() {
    const name = document.getElementById("eventName").value;
    const startInput = document.getElementById("startTime").value;
    const endInput = document.getElementById("endTime").value;

    if (!name || !startInput || !endInput) {
        alert("Please fill all fields");
        return;
    }

    let start = timeToMinutes(startInput);
    let end = timeToMinutes(endInput);

    if (start >= end) {
        alert("End time must be after start time");
        return;
    }

    // Add event tentatively
    events.push({ name, start, end });
    
    // Auto-schedule conflicts
    autoSchedule();

    // Clear input fields
    document.getElementById("eventName").value = "";
    document.getElementById("startTime").value = "";
    document.getElementById("endTime").value = "";

    renderEvents();
}

// Auto-schedule events to avoid conflicts
function autoSchedule() {
    // Sort events by requested start time
    events.sort((a, b) => a.start - b.start);

    let scheduled = [];
    const DAY_START = 0;
    const DAY_END = 24 * 60;

    for (let i = 0; i < events.length; i++) {
        let e = events[i];
        if (scheduled.length === 0) {
            scheduled.push({ ...e });
            continue;
        }

        let prev = scheduled[scheduled.length - 1];

        if (e.start >= prev.end) {
            // No conflict, keep original time
            scheduled.push({ ...e });
        } else {
            // Conflict: move event to earliest free slot after prev.end
            let duration = e.end - e.start;
            e.start = prev.end;
            e.end = e.start + duration;

            // Ensure it does not go past the end of day
            if (e.end > DAY_END) {
                e.end = DAY_END;
                e.start = DAY_END - duration;
            }

            scheduled.push({ ...e });
        }
    }

    events = scheduled;
}

// Render schedule
function renderEvents() {
    let output = "<h3>Updated Schedule:</h3><ul>";
    for (let e of events) {
        output += `<li>${e.name} → ${minutesToTime(e.start)} - ${minutesToTime(e.end)}</li>`;
    }
    output += "</ul>";
    document.getElementById("results").innerHTML = output;
}

// Manual trigger
function showSchedule() {
    renderEvents();
}