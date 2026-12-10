export function LogoMark({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" className="fill-[#0F2942] dark:fill-sky-600" />
      <path
        d="M12 14.5C12 13.1193 13.1193 12 14.5 12H25.5C26.8807 12 28 13.1193 28 14.5V22.5C28 23.8807 26.8807 25 25.5 25H14.5C13.1193 25 12 23.8807 12 22.5V14.5Z"
        stroke="white"
        strokeWidth="2"
      />
      <path d="M16.5 29H23.5" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M20 25V29" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
      <path d="M17.5 18.5L15.5 18.5M24.5 18.5L22.5 18.5M19.5 16L20.5 21" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
