interface Props extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

// Broto, the VegCom assistant: a smiling seed with two leaves.
// Uses currentColor, so it follows the text color like the Phosphor icons.
export default function Broto({ size = 24, ...props }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <path d="M12 9.5V7" />
      <path
        d="M12 7c-.4-2.4-2.6-3.8-5.6-3.4.2 2.9 2.6 4.3 5.6 3.4Z"
        fill="currentColor"
      />
      <path
        d="M12 7c.5-2.9 3-4.6 6.4-4.1-.3 3.4-3 5-6.4 4.1Z"
        fill="currentColor"
      />
      <path d="M5 15.5c0-3.6 3.1-6 7-6s7 2.4 7 6-3.1 5.5-7 5.5-7-1.9-7-5.5Z" />
      <circle cx="9.4" cy="15" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="14.6" cy="15" r="1.1" fill="currentColor" stroke="none" />
      <path d="M10.4 17.6c.9.7 2.3.7 3.2 0" />
    </svg>
  );
}
