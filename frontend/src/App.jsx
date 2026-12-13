import {useEffect, useState} from 'react';
import {DateTime} from "luxon";
import {GetSettings, SetSettings as SetBackendSettings, CheckForUpdates} from "../bindings/clock-dashboard/app";
import Clock from './clock';
import {CurrentConditions, HourlyForecast, DailyForecast, WeatherUnavailable} from './weather';
import useWeather from './useWeather';
import Settings, {themeClass} from "./settings.jsx";
import Calendar from "./calendar.jsx";
import {Settings2, WifiOff} from "lucide-react";

const App = () => {
    const [showSettings, setShowSettings] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [settings, setSettings] = useState({})
    const [isCheckingUpdates, setIsCheckingUpdates] = useState(false);
    const [now, setNow] = useState(DateTime.now())
    const [online, setOnline] = useState(window.navigator.onLine);

    useEffect(() => {
        SetBackendSettings(JSON.stringify(settings))
    }, [settings])

    useEffect(() => {
        setIsCheckingUpdates(true);
        CheckForUpdates().then(() => {
            setIsCheckingUpdates(false);

            GetSettings().then(data => {
                data = JSON.parse(data)
                setSettings(data)
                if(data.first_run) {
                    setShowSettings(true)
                }
                setIsLoading(false)
            });
        })
    }, [])

    useEffect(() => {
        const timer = setInterval(() => setNow(DateTime.now()), 1000)
        const goOnline = () => setOnline(true);
        const goOffline = () => setOnline(false);
        window.addEventListener('online', goOnline);
        window.addEventListener('offline', goOffline);

        return () => {
            clearInterval(timer)
            window.removeEventListener('online', goOnline);
            window.removeEventListener('offline', goOffline);
        }
    }, [])

    const {currentWeather, nextHours, sunrise, sunset} = useWeather(settings);

    if (isCheckingUpdates) {
        return <div className="fixed inset-0 flex flex-col justify-center items-center text-center">
            <div className="font-mono text-xs uppercase">Checking Updates...</div>
        </div>;
    }

    if (isLoading) {
        return <div className="fixed inset-0 flex flex-col justify-center items-center text-center">
            <div className="font-mono text-xs uppercase">Loading...</div>
        </div>;
    }

    const hasWeather = currentWeather?.current && currentWeather.daily && nextHours.length > 0;

    return <div className={`${themeClass(settings)} fixed inset-0 bg-(--bg) font-sans`}>
        {showSettings && <Settings settings={settings} onChange={setSettings} onClose={() => {
            setShowSettings(false)
            if (settings.first_run) {
                setSettings({...settings, first_run: false})
            }
        }} />}

        {!online && <div className="relative flex h-full flex-col items-center justify-center overflow-hidden [background:var(--left)] text-center">
            <WifiOff size={30} strokeWidth={1.5} className="absolute top-6 right-6 text-(--left-muted) opacity-70"/>
            <Clock now={now} settings={settings} className="text-[11rem]"/>
            <div className="mt-6 text-3xl text-(--left-text)">
                <span className="font-semibold text-(--day)">{now.toFormat('EEEE')}</span>, <span className="font-semibold text-(--date-num)">{now.toFormat('d')}</span> {now.toFormat('LLLL yyyy')}
            </div>
        </div>}

        {online && <div className="flex h-full overflow-hidden">
            <div className="flex w-[42%] shrink-0 flex-col [background:var(--left)] px-5 pt-5 pb-4">
                <div className="flex items-start justify-between">
                    <div>
                        <div className="text-[1.75rem] leading-tight font-semibold text-(--day)">{now.toFormat('EEEE')}</div>
                        <div className="text-lg text-(--left-text)">
                            <span className="font-semibold text-(--date-num)">{now.toFormat('d')}</span> {now.toFormat('LLLL yyyy')}
                        </div>
                    </div>
                    <button type="button" className="flex size-[46px] items-center justify-center rounded-full border border-white/20 bg-(--left-button) text-white" onClick={() => setShowSettings(true)}>
                        <Settings2 size={22}/>
                    </button>
                </div>

                <div className="flex min-h-0 flex-1 flex-col justify-center overflow-hidden py-3">
                    <Calendar settings={settings}/>
                </div>

                <Clock now={now} settings={settings} className="text-[6.75rem]"/>
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-y-3 bg-(--right) px-5 pt-4 pb-3">
                {hasWeather ? <>
                    <CurrentConditions settings={settings} currentWeather={currentWeather} sunrise={sunrise} sunset={sunset}/>
                    <HourlyForecast settings={settings} currentWeather={currentWeather} nextHours={nextHours}/>
                    <DailyForecast settings={settings} currentWeather={currentWeather}/>
                </> : <WeatherUnavailable onOpenSettings={() => setShowSettings(true)}/>}
            </div>
        </div>}
    </div>;
}

export default App
