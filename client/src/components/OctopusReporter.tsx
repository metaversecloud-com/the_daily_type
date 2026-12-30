export const OctopusReporter = () => (
  <svg
    className="tg-art"
    viewBox="0 0 320 200"
    role="img"
    aria-label="An octopus reporter wearing a press hat and holding pencils"
  >
    <defs>
      <pattern id="tg-dots" width="9" height="9" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="2.1" fill="#111" opacity=".17" />
      </pattern>
    </defs>
    <path d="M18 40 L302 26 L296 196 L10 200Z" fill="var(--tg-accent)" />
    <path d="M18 40 L302 26 L296 196 L10 200Z" fill="url(#tg-dots)" />
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[
        ["#111", 23],
        ["#FF6B35", 15],
      ].map(([color, width]) => (
        <g key={color} stroke={String(color)} strokeWidth={width}>
          <path d="M130 138C100 146 84 128 66 104" />
          <path d="M190 138C220 146 238 126 254 98" />
          <path d="M134 146C112 172 84 160 60 172" />
          <path d="M186 146C208 172 236 160 262 174" />
          <path d="M146 150C140 172 124 178 108 186" />
          <path d="M174 150C180 172 196 178 212 186" />
        </g>
      ))}
    </g>
    <path
      d="M106 108C104 62 126 44 160 44S216 62 214 108C213 142 196 158 160 158S107 142 106 108Z"
      fill="#FF6B35"
      stroke="#111"
      strokeWidth="4"
    />
    <g stroke="#111" strokeWidth="4">
      <circle cx="142" cy="102" r="15" fill="#fff" />
      <circle cx="180" cy="102" r="15" fill="#fff" />
      <path d="M146 130Q161 143 177 129" fill="none" strokeLinecap="round" />
    </g>
    <circle cx="146" cy="105" r="6" fill="#111" />
    <circle cx="184" cy="105" r="6" fill="#111" />
    <g transform="rotate(-7 160 52)" stroke="#111" strokeWidth="4" strokeLinejoin="round">
      <path d="M122 58L128 22Q144 14 160 22Q176 14 192 22L198 58Z" fill="#fff" />
      <path d="M122 58L124 46H196L198 58Z" fill="#111" />
      <rect x="92" y="57" width="136" height="11" rx="3" fill="#fff" />
      <g transform="rotate(12 182 36)">
        <rect x="162" y="25" width="42" height="21" fill="#FFE600" strokeWidth="3" />
        <text
          x="183"
          y="40"
          textAnchor="middle"
          fontFamily="Space Grotesk,sans-serif"
          fontWeight="700"
          fontSize="12"
          stroke="none"
          fill="#111"
        >
          PRESS
        </text>
      </g>
    </g>
    <g stroke="#111" strokeWidth="3" strokeLinejoin="round">
      <g transform="rotate(-24 62 92)">
        <rect x="56" y="52" width="13" height="50" fill="#FFE600" />
        <path d="M56 52L62.500 36L69 52Z" fill="#fff" />
      </g>
      <g transform="rotate(22 258 88)">
        <rect x="252" y="48" width="13" height="50" fill="#FFE600" />
        <path d="M252 48L258.500 32L265 48Z" fill="#fff" />
      </g>
    </g>
  </svg>
);

export default OctopusReporter;
