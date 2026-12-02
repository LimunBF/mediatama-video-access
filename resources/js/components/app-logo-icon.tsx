import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
            <rect
                x="2.5"
                y="4.5"
                width="19"
                height="15"
                rx="3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
            />
            <path d="M10 8.5 15.5 12 10 15.5Z" fill="currentColor" />
        </svg>
    );
}
