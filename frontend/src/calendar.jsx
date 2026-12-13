import {DateTime} from "luxon";
import {useEffect, useState} from 'react';
import {CalendarCheck} from "lucide-react";

const updateIntervalMinutes = 60;

// https://gist.github.com/dhoeric/76bd1c15168ee0ee61ad3bf1730dcb65
export const calendarsList = {
    "en.judaism#holiday@group.v.calendar.google.com": {label: "Jewish Holidays", color: "#a78bfa"},
    "en.jewish.official#holiday@group.v.calendar.google.com": {label: "Holidays in Israel", color: "#60a5fa"},
    "en.usa.official#holiday@group.v.calendar.google.com": {label: "Holidays in United States", color: "#f472b6"},
};

const Calendar = ({settings}) => {
    const [events, setEvents] = useState(JSON.parse(localStorage.getItem('calendar'))?.events || []);

    useEffect(() => {
        if (!settings.google_calendar_api_key || !settings.google_calendars_list || settings.google_calendars_list.length <= 0) {
            setEvents([]);
            return;
        }

        const updateCalendar = async () => {
            const events = [];
            const startTime = DateTime.now().set({hour: 0, minute: 0}).setZone('UTC').toISO()
            const endTime = DateTime.now().set({hour: 0, minute: 0}).plus({months: 1, days: 1}).setZone('UTC').toISO()

            try {
                await Promise.all(settings.google_calendars_list.map(async calendarKey => {
                    const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarKey)}/events?key=${encodeURIComponent(settings.google_calendar_api_key)}&timeMin=${encodeURIComponent(startTime)}&timeMax=${encodeURIComponent(endTime)}`)
                    const result = await response.json()
                    if (!response.ok) {
                        throw new Error(result.error?.message || `Calendar request failed with status ${response.status}`);
                    }

                    result.items.forEach(event => {
                        const start = event.start.date || event.start.dateTime;
                        if (events.find(e => e.label === event.summary && e.start === start)) {
                            return;
                        }

                        events.push({id: event.id, start, label: event.summary, calendar: calendarKey})
                    });
                }))
            } catch (e) {
                console.error(e)
                events.length = 0;
            }

            events.sort((a, b) => DateTime.fromISO(a.start) - DateTime.fromISO(b.start))
            setEvents(events)
            localStorage.setItem('calendar', JSON.stringify({calendars: settings.google_calendars_list, events}))
        }

        const calendarData = JSON.parse(localStorage.getItem('calendar'))
        if (!calendarData || JSON.stringify(settings.google_calendars_list) !== JSON.stringify(calendarData.calendars)) {
            updateCalendar();
        }

        const timer = setInterval(updateCalendar, updateIntervalMinutes * 60 * 1000)
        return () => {
            clearInterval(timer)
        }
    }, [settings]);

    if (events.length <= 0) {
        return <div className="flex items-center gap-x-3 text-lg text-(--left-text)">
            <CalendarCheck size={22} strokeWidth={1.75} className="text-(--left-muted)"/>
            No upcoming events
        </div>;
    }

    return <div className="flex flex-col gap-y-2.5">
        {events.slice(0, 5).map(event => <div key={event.id} className="flex items-start text-base leading-snug">
            <span className="mr-3 mt-0.5 h-5 w-1 shrink-0 rounded-full" style={{backgroundColor: calendarsList[event.calendar]?.color || 'currentColor'}}/>
            <span className="w-16 shrink-0 text-(--left-muted)">{DateTime.fromISO(event.start).toFormat('d LLL')}</span>
            <span className="min-w-0 font-medium text-(--left-text)">{event.label}</span>
        </div>)}
    </div>;
}
export default Calendar
