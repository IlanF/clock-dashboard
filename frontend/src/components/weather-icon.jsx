import {useId} from 'react';
import {CircleHelp} from 'lucide-react';

// WMO weather interpretation codes: https://open-meteo.com/en/docs
// sky:    'full' = sun/moon only, 'small' = small sun/moon behind the cloud
// cloud:  'small' | 'medium' | 'large' (front, centered) | 'top' (raised, for precipitation)
// precip: [type, x, y] glyphs drawn below the cloud
const icons = {
    0: {label: 'Clear sky', sky: 'full'},
    1: {label: 'Mainly clear', sky: 'small', cloud: 'small'},
    2: {label: 'Partly cloudy', sky: 'small', cloud: 'medium'},
    3: {label: 'Overcast', cloud: 'large', back: true},
    45: {label: 'Fog', cloud: 'top', fog: [[5, 19, 16.5], [7, 19, 19.5], [9, 16, 22.5]]},
    48: {label: 'Rime fog', cloud: 'top', fog: [[4, 13, 17.5], [4, 11, 20.5]], precip: [['flake', 16.5, 19]]},
    51: {label: 'Light drizzle', cloud: 'top', precip: [['dot', 9, 18.5], ['dot', 12, 18.5], ['dot', 15, 18.5]]},
    53: {label: 'Drizzle', cloud: 'top', precip: [['dot', 9, 17.8], ['dot', 12, 17.8], ['dot', 15, 17.8], ['dot', 10.5, 20.8], ['dot', 13.5, 20.8]]},
    55: {label: 'Dense drizzle', cloud: 'top', precip: [['dot', 7.5, 17.8], ['dot', 10.5, 17.8], ['dot', 13.5, 17.8], ['dot', 16.5, 17.8], ['dot', 9, 20.8], ['dot', 12, 20.8], ['dot', 15, 20.8]]},
    56: {label: 'Freezing drizzle', cloud: 'top', precip: [['dot', 8, 18.5], ['dot', 11, 18.5], ['dot', 14, 18.5], ['flake', 17.5, 19]]},
    57: {label: 'Freezing drizzle', cloud: 'top', precip: [['dot', 8, 17.8], ['dot', 11, 17.8], ['dot', 14, 17.8], ['dot', 9.5, 20.8], ['dot', 12.5, 20.8], ['flake', 17.5, 19]]},
    61: {label: 'Light rain', cloud: 'top', precip: [['drop', 10.5, 19], ['drop', 14, 19]]},
    63: {label: 'Rain', cloud: 'top', precip: [['drop', 9, 19], ['drop', 12.5, 19], ['drop', 16, 19]]},
    65: {label: 'Heavy rain', cloud: 'top', precip: [['drop', 7.5, 19], ['drop', 11, 19], ['drop', 14.5, 19], ['drop', 18, 19]]},
    66: {label: 'Freezing rain', cloud: 'top', precip: [['drop', 9, 19], ['drop', 12.5, 19], ['flake', 16.5, 19]]},
    67: {label: 'Freezing rain', cloud: 'top', precip: [['drop', 7.5, 19], ['drop', 11, 19], ['drop', 14.5, 19], ['flake', 18.5, 19]]},
    71: {label: 'Light snow', cloud: 'top', precip: [['flake', 10, 19], ['flake', 14, 19]]},
    73: {label: 'Snow', cloud: 'top', precip: [['flake', 8, 19], ['flake', 12, 19], ['flake', 16, 19]]},
    75: {label: 'Heavy snow', cloud: 'top', precip: [['flake', 8, 17.3], ['flake', 12, 17.3], ['flake', 16, 17.3], ['flake', 10, 21.3], ['flake', 14, 21.3]]},
    77: {label: 'Snow grains', cloud: 'top', precip: [['hail', 9, 18], ['hail', 12, 18], ['hail', 15, 18], ['hail', 10.5, 21], ['hail', 13.5, 21]]},
    80: {label: 'Light showers', sky: 'small', cloud: 'top', precip: [['drop', 10.5, 19], ['drop', 14, 19]]},
    81: {label: 'Showers', sky: 'small', cloud: 'top', precip: [['drop', 9, 19], ['drop', 12.5, 19], ['drop', 16, 19]]},
    82: {label: 'Violent showers', sky: 'small', cloud: 'top', precip: [['drop', 7.5, 19], ['drop', 11, 19], ['drop', 14.5, 19], ['drop', 18, 19]]},
    85: {label: 'Snow showers', sky: 'small', cloud: 'top', precip: [['flake', 10, 19], ['flake', 14, 19]]},
    86: {label: 'Heavy snow showers', sky: 'small', cloud: 'top', precip: [['flake', 8, 19], ['flake', 12, 19], ['flake', 16, 19]]},
    95: {label: 'Thunderstorm', cloud: 'top', precip: [['bolt', 12, 18]]},
    96: {label: 'Thunderstorm with hail', cloud: 'top', precip: [['hail', 7.5, 19], ['bolt', 12, 18], ['hail', 16.5, 19]]},
    99: {label: 'Thunderstorm with hail', cloud: 'top', precip: [['hail', 7, 18.5], ['hail', 8.5, 21.5], ['bolt', 12, 18], ['hail', 17, 18.5], ['hail', 15.5, 21.5]]},
};

export const weatherLabel = code => icons[code]?.label || 'Unknown';

const cloudPath = 'M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z';
const moonPath = 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z';
const stroke = 1.75;

const cloudTransforms = {
    // [translateX, translateY, scale]
    small: [10, 11, 0.55],
    medium: [7, 8, 0.7],
    large: [0.5, 5, 0.8],
    top: [1.8, -3, 0.85],
    topRight: [7.5, 2, 0.68],
    back: [12, 2, 0.45],
};

const Cloud = ({at, color = 'var(--icon-cloud)', ...props}) => {
    const [x, y, scale] = cloudTransforms[at];
    return <path d={cloudPath} transform={`translate(${x} ${y}) scale(${scale})`} strokeWidth={stroke / scale} stroke={color} {...props}/>;
};

const Sun = ({cx, cy, r, rays}) => <g stroke="#fbbf24">
    <circle cx={cx} cy={cy} r={r}/>
    {[0, 45, 90, 135, 180, 225, 270, 315].map(angle => {
        const rad = angle * Math.PI / 180;
        return <line key={angle} x1={cx + Math.cos(rad) * rays[0]} y1={cy + Math.sin(rad) * rays[0]} x2={cx + Math.cos(rad) * rays[1]} y2={cy + Math.sin(rad) * rays[1]}/>;
    })}
</g>;

const Moon = ({transform, scale = 1}) => <path d={moonPath} transform={transform} strokeWidth={stroke / scale} stroke="var(--icon-moon)"/>;

const Glyph = ({glyph: [type, x, y]}) => {
    switch (type) {
        case 'dot':
            return <circle cx={x} cy={y} r={1} fill="#60a5fa" stroke="none"/>;
        case 'hail':
            return <circle cx={x} cy={y} r={1.1} fill="var(--icon-snow)" stroke="none"/>;
        case 'drop':
            return <line x1={x + 0.8} y1={y - 1.6} x2={x - 0.8} y2={y + 1.6} stroke="#60a5fa"/>;
        case 'flake':
            return <g stroke="var(--icon-snow)" strokeWidth={1.4}>
                <line x1={x} y1={y - 1.6} x2={x} y2={y + 1.6}/>
                <line x1={x - 1.4} y1={y - 0.8} x2={x + 1.4} y2={y + 0.8}/>
                <line x1={x - 1.4} y1={y + 0.8} x2={x + 1.4} y2={y - 0.8}/>
            </g>;
        case 'bolt':
            return <path d={`M${x + 0.5} ${y - 4}L${x - 2.5} ${y + 0.5}H${x}L${x - 1} ${y + 4.5}L${x + 2.5} ${y - 0.5}H${x}Z`} fill="#fbbf24" stroke="#fbbf24" strokeWidth={0.6}/>;
    }
};

const WeatherIcon = ({type, night = false, size = 24, className = ''}) => {
    const maskId = useId();
    const icon = icons[type];

    if (!icon) {
        return <CircleHelp size={size} className={`text-(--muted) ${className}`}/>;
    }

    // Showers draw a smaller cloud on the right so the sun/moon stays visible
    const cloudAt = icon.sky === 'small' && icon.cloud === 'top' ? 'topRight' : icon.cloud;
    const precipShift = cloudAt === 'topRight' ? 'translate(3.5 -1.5)' : undefined;

    return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" className={className}>
        {cloudAt && <mask id={maskId}>
            <rect width="24" height="24" fill="white"/>
            <Cloud at={cloudAt} color="black" fill="black" strokeWidth={4}/>
        </mask>}

        <g mask={cloudAt ? `url(#${maskId})` : undefined}>
            {icon.sky === 'full' && (night
                ? <Moon/>
                : <Sun cx={12} cy={12} r={4.5} rays={[7, 9.5]}/>)}
            {icon.sky === 'small' && (night
                ? <Moon transform="translate(-0.5 -0.5) scale(0.55)" scale={0.55}/>
                : <Sun cx={7.5} cy={7.5} r={3} rays={[4.6, 6.2]}/>)}
            {icon.back && <Cloud at="back" color="var(--icon-cloud-back)"/>}
        </g>

        {cloudAt && <Cloud at={cloudAt}/>}

        {icon.fog?.map(([x1, x2, y]) => <line key={y} x1={x1} y1={y} x2={x2} y2={y} stroke="var(--icon-cloud)"/>)}

        <g transform={precipShift}>
            {icon.precip?.map(glyph => <Glyph key={glyph.join()} glyph={glyph}/>)}
        </g>
    </svg>;
};

export default WeatherIcon;
