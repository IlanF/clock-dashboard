import {DateTime} from "luxon";
import {CloudOff} from "lucide-react";
import WeatherIcon, {weatherLabel} from "./components/weather-icon.jsx";
import {convertTemp} from "./useWeather.js";

const SunIcon = ({up}) => <svg viewBox="0 0 24 24" width={26} height={26} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 20h18M6.5 20a5.5 5.5 0 0 1 11 0M12 3v9"/>
    <path d={up ? 'M9 6l3-3 3 3' : 'M9 9l3 3 3-3'}/>
</svg>;

export const CurrentConditions = ({settings, currentWeather, sunrise, sunset}) => <div className="flex items-start justify-between">
    <div className="flex items-center gap-x-3">
        <WeatherIcon type={currentWeather.current.weather_code} night={currentWeather.current.is_day === 0} size={60}/>
        <span className="text-[5rem] font-light leading-none text-(--text)">
            {Math.round(convertTemp(currentWeather.current.temperature_2m, currentWeather.current_units.temperature_2m, settings.temp_unit))}&deg;
        </span>
    </div>
    <div className="flex gap-x-7 pt-3 text-lg text-(--soft)">
        <div className="flex flex-col items-center">
            <span className="text-amber-400"><SunIcon up/></span>
            {sunrise.replace(/([AP]M)/, ' $1')}
        </div>
        <div className="flex flex-col items-center">
            <span className="text-pink-400"><SunIcon/></span>
            {sunset.replace(/([AP]M)/, ' $1')}
        </div>
    </div>
</div>;

export const HourlyForecast = ({settings, currentWeather, nextHours}) => <div className="flex justify-around rounded-2xl bg-(--card) px-2 py-2">
    {nextHours.map((hour, index) => <div key={hour.time.toISO()} className="flex flex-col items-center gap-y-1">
        <span className={`text-sm font-semibold ${index === 0 ? 'text-(--accent)' : 'text-(--muted)'}`}>
            {index === 0 ? 'Now' : hour.time.toLocaleString({hour: '2-digit', minute: '2-digit', hour12: settings.clock_type === '12'})}
        </span>
        <WeatherIcon type={hour.weather_code} night={hour.is_day === 0} size={28}/>
        <span className="text-xl font-light text-(--text)">
            {Math.round(convertTemp(hour.temperature_2m, currentWeather.hourly_units.temperature_2m, settings.temp_unit))}&deg;
        </span>
    </div>)}
</div>;

export const DailyForecast = ({settings, currentWeather}) => <div className="flex flex-col">
    {currentWeather.daily.time.map((date, index) => {
        const isToday = date === DateTime.now().setZone(currentWeather.timezone).toISODate();
        const temp = key => Math.round(convertTemp(currentWeather.daily[key][index], currentWeather.daily_units[key], settings.temp_unit));

        return <div key={date} className={`flex items-center gap-x-4 rounded-full px-3 h-[1.75rem] text-base ${isToday ? 'bg-(--highlight)' : ''}`}>
            <span className={`w-14 font-semibold ${isToday ? 'text-(--accent)' : 'text-(--soft)'}`}>
                {isToday ? 'Today' : DateTime.fromISO(date, {zone: currentWeather.timezone}).setZone().toFormat('EEE')}
            </span>
            <WeatherIcon type={currentWeather.daily.weather_code[index]} size={26}/>
            <span className="flex-1 truncate text-(--muted)">{weatherLabel(currentWeather.daily.weather_code[index])}</span>
            <span className="w-10 text-right text-(--muted)">{temp('temperature_2m_min')}&deg;</span>
            <span className="w-10 text-right font-bold text-(--text)">{temp('temperature_2m_max')}&deg;</span>
        </div>;
    })}
</div>;

export const WeatherUnavailable = ({onOpenSettings}) => <div className="flex h-full flex-col items-center justify-center text-center">
    <CloudOff size={96} strokeWidth={1.5} className="text-(--muted)"/>
    <h2 className="mt-3 text-2xl font-semibold text-(--text)">Weather unavailable</h2>
    <p className="mt-2 max-w-72 text-base text-(--soft)">The forecast couldn't be loaded. Check your location in Settings.</p>
    <button type="button" className="mt-5 rounded-full bg-(--accent) px-6 py-2.5 text-base font-semibold text-(--on-accent)" onClick={onOpenSettings}>
        Open Settings
    </button>
    <span className="mt-3 text-sm text-(--muted)">Retrying automatically</span>
</div>;
