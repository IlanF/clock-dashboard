const Clock = ({now, settings, className = ''}) => {
    const [hours, minutes] = now.toLocaleString({
        hour: '2-digit',
        minute: '2-digit',
        hour12: settings.clock_type === '12',
    }).replace(/\s*[AP]M/i, '').trim().split(':');

    return <div className={`flex items-center font-light leading-none text-white ${className}`}>
        <span>{hours}</span>
        <span className="mx-[0.06em] flex h-[0.62em] flex-col justify-between animate-[pulse_2s_linear_infinite]">
            <span className="size-[0.1em] rounded-full bg-white/60"/>
            <span className="size-[0.1em] rounded-full bg-white/60"/>
        </span>
        <span>{minutes}</span>
        {settings.clock_type === '12' && <span className="ml-3 self-end mb-[0.12em] text-[0.22em] font-normal text-white/70">{now.toFormat('a')}</span>}
    </div>;
}
export default Clock
