import {ToggleFullscreen, GetVersion} from "../bindings/clock-dashboard/app";
import {Application, Browser} from "@wailsio/runtime";
import {ArrowUpRight, Calendar, Cloud, CodeXml, Info, LogOut, Monitor, Moon, Sun, X} from "lucide-react";
import {useState, useEffect} from "react";
import {DateTime} from "luxon";
import {calendarsList} from "./calendar.jsx";

export const themeClass = settings => settings.theme === 'light' ? 'theme-light' : (settings.oled_mode ? 'theme-oled' : 'theme-dark');

const sourceUrl = 'https://github.com/IlanF/clock-dashboard';

const tabs = {
    display: {label: 'Display', icon: Monitor},
    weather: {label: 'Weather', icon: Cloud},
    calendar: {label: 'Calendar', icon: Calendar},
    about: {label: 'About', icon: Info},
};

const box = 'rounded-2xl border bg-(--card)';
const boxBorder = selected => selected ? 'border-2 border-(--accent) bg-(--highlight)' : 'border-2 border-(--card-border)';

const Choice = ({selected, onClick, children}) => <button type="button" onClick={onClick} className={`${box} ${boxBorder(selected)} flex flex-1 flex-col items-center justify-center py-1 text-(--text)`}>
    {children}
</button>;

const Toggle = ({title, description, checked, disabled, onChange}) => <label className={`${box} border-(--card-border) flex items-center justify-between px-4 py-2 ${disabled ? 'opacity-50' : ''}`}>
    <span>
        <span className="block text-base text-(--text)">{title}</span>
        <span className="block text-sm text-(--muted)">{description}</span>
    </span>
    <input type="checkbox" className="sr-only" checked={checked} disabled={disabled} onChange={e => onChange(e.target.checked)}/>
    <span className={`flex h-9 w-16 items-center rounded-full border-2 px-1 transition-colors ${checked ? 'justify-end border-(--accent) bg-(--accent)' : 'justify-start border-(--card-border)'}`}>
        <span className={`size-6 rounded-full ${checked ? 'bg-(--on-accent)' : 'bg-(--muted)'}`}/>
    </span>
</label>;

const Label = ({children}) => <div className="mb-1 text-sm text-(--soft)">{children}</div>;

// Every change is saved right away through onChange
const Settings = ({settings, onChange, onClose}) => {
    const [appVersion, setAppVersion] = useState('0.0.0');
    const [tab, setTab] = useState('display');
    const [confirmExit, setConfirmExit] = useState(false);

    useEffect(() => {
        GetVersion().then(setAppVersion)
    }, [])

    const set = (name, value) => onChange({...settings, [name]: value});
    const calendars = settings.google_calendars_list || [];
    const toggleCalendar = (key, checked) => set('google_calendars_list', checked
        ? [...calendars, key]
        : calendars.filter(v => v !== key));

    const now = DateTime.now();

    return <div className={`${themeClass(settings)} fixed inset-0 z-50 flex flex-col bg-(--bg) px-5 py-4 font-sans text-(--text)`}>
        <div className="mb-3 flex items-center justify-between">
            <h1 className="text-3xl font-light">Settings</h1>
            <button type="button" className={`${box} border-2 border-(--card-border) px-3 py-2 text-(--soft)`} onClick={onClose} title="Close">
                <X size={20}/>
            </button>
        </div>

        {confirmExit && <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/60">
            <div className="w-96 rounded-3xl border border-(--card-border) bg-(--right) p-5">
                <h2 className="text-xl font-semibold">Exit Clock Dashboard?</h2>
                <p className="mt-1 text-(--muted)">The app will close.</p>
                <div className="mt-5 flex gap-x-3">
                    <button type="button" className={`${box} border-2 border-(--card-border) flex-1 py-2.5 font-semibold text-(--soft)`} onClick={() => setConfirmExit(false)}>
                        Cancel
                    </button>
                    <button type="button" className="flex flex-1 items-center justify-center gap-x-2 rounded-2xl bg-rose-500 py-2.5 font-semibold text-white" onClick={() => Application.Quit()}>
                        <LogOut size={18}/>
                        Exit
                    </button>
                </div>
            </div>
        </div>}

        <div className="flex min-h-0 flex-1 gap-x-4">
            <div className="flex w-[13.25rem] shrink-0 flex-col gap-y-2.5">
                {Object.entries(tabs).map(([key, {label, icon: Icon}]) => <button key={key} type="button" onClick={() => setTab(key)}
                    className={`${box} ${boxBorder(tab === key)} flex items-center gap-x-3 px-4 py-3 text-lg font-semibold ${tab === key ? 'text-(--text)' : 'text-(--soft)'}`}>
                    <Icon size={20} className={tab === key ? 'text-(--accent)' : 'text-(--muted)'}/>
                    {label}
                </button>)}

                <button type="button" className="mt-auto flex items-center justify-center gap-x-2 rounded-2xl border-2 border-rose-400 py-3 text-lg font-semibold text-rose-500" onClick={() => setConfirmExit(true)}>
                    <LogOut size={20}/>
                    Exit
                </button>
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-y-3 overflow-y-auto rounded-3xl border border-(--card-border) bg-(--right) p-4">
                {tab === 'display' && <>
                    <div>
                        <Label>Time format</Label>
                        <div className="flex gap-x-3">
                            <Choice selected={settings.clock_type === '24'} onClick={() => set('clock_type', '24')}>
                                <span className="font-semibold text-(--soft)">24 hours</span>
                                <span className="text-2xl">{now.toFormat('HH:mm')}</span>
                            </Choice>
                            <Choice selected={settings.clock_type === '12'} onClick={() => set('clock_type', '12')}>
                                <span className="font-semibold text-(--soft)">12 hours</span>
                                <span className="text-2xl">{now.toFormat('h:mm a')}</span>
                            </Choice>
                        </div>
                    </div>

                    <div>
                        <Label>Appearance</Label>
                        <div className="flex gap-x-3">
                            <Choice selected={settings.theme === 'light'} onClick={() => set('theme', 'light')}>
                                <span className="flex items-center gap-x-3 py-1 text-lg font-semibold"><Sun className="text-amber-400"/> Light</span>
                            </Choice>
                            <Choice selected={settings.theme !== 'light'} onClick={() => set('theme', 'dark')}>
                                <span className="flex items-center gap-x-3 py-1 text-lg font-semibold"><Moon className="text-(--accent)"/> Dark</span>
                            </Choice>
                        </div>
                    </div>

                    <Toggle title="OLED mode" description={settings.theme === 'light' ? 'Available in dark mode' : 'True black background'}
                            checked={settings.oled_mode} disabled={settings.theme === 'light'} onChange={checked => set('oled_mode', checked)}/>

                    <Toggle title="Fullscreen" description="Hide the window frame"
                            checked={!!settings.fullscreen} onChange={checked => {ToggleFullscreen(); set('fullscreen', checked)}}/>
                </>}

                {tab === 'weather' && <>
                    <div>
                        <Label>Unit</Label>
                        <div className="flex gap-x-3">
                            <Choice selected={settings.temp_unit === 'c'} onClick={() => set('temp_unit', 'c')}>
                                <span className="font-semibold text-(--soft)">Celsius</span>
                                <span className="text-2xl">&deg;C</span>
                            </Choice>
                            <Choice selected={settings.temp_unit === 'f'} onClick={() => set('temp_unit', 'f')}>
                                <span className="font-semibold text-(--soft)">Fahrenheit</span>
                                <span className="text-2xl">&deg;F</span>
                            </Choice>
                        </div>
                    </div>

                    <div className="flex gap-x-3">
                        <div className="flex-1">
                            <Label>Latitude</Label>
                            <input type="text" defaultValue={settings.lat} onBlur={e => set('lat', parseFloat(e.target.value) || 0)}/>
                        </div>
                        <div className="flex-1">
                            <Label>Longitude</Label>
                            <input type="text" defaultValue={settings.lon} onBlur={e => set('lon', parseFloat(e.target.value) || 0)}/>
                        </div>
                    </div>
                </>}

                {tab === 'calendar' && <>
                    <div>
                        <Label>Google Calendar API key</Label>
                        <input type="password" defaultValue={settings.google_calendar_api_key} onBlur={e => set('google_calendar_api_key', e.target.value)}/>
                    </div>

                    <div className="flex flex-col gap-y-2.5">
                        <Label>Calendars to show</Label>
                        {Object.entries(calendarsList).map(([key, {label, color}]) => {
                            const checked = calendars.includes(key);
                            return <label key={key} className={`${box} ${checked ? 'border-2 border-(--accent)' : 'border-2 border-(--card-border)'} flex items-center gap-x-4 px-4 py-2.5 text-lg`}>
                                <input type="checkbox" checked={checked} onChange={e => toggleCalendar(key, e.target.checked)}/>
                                <span className="size-2.5 rounded-full" style={{backgroundColor: color}}/>
                                {label}
                            </label>;
                        })}
                    </div>
                </>}

                {tab === 'about' && <>
                    <div>
                        <h2 className="text-2xl font-light">Clock Dashboard</h2>
                        <div className="text-sm text-(--muted)">Clock, weather and calendar for your desk</div>
                    </div>

                    <div className={`${box} border-(--card-border) flex items-center justify-between px-4 py-3 text-lg`}>
                        <span className="text-(--soft)">Version</span>
                        <span className="text-xl">{appVersion}</span>
                    </div>

                    <button type="button" onClick={() => Browser.OpenURL(sourceUrl)} className={`${box} border-2 border-(--card-border) flex items-center gap-x-4 px-4 py-2.5 text-left`}>
                        <CodeXml className="text-(--accent)"/>
                        <span className="flex-1">
                            <span className="block text-lg font-semibold">Source code</span>
                            <span className="block text-sm text-(--muted)">{sourceUrl.replace('https://', '')}</span>
                        </span>
                        <ArrowUpRight className="text-(--muted)"/>
                    </button>
                </>}
            </div>
        </div>
    </div>
}
export default Settings;
