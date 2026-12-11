type IconName =
  | 'search'
  | 'cart'
  | 'user'
  | 'orders'
  | 'logout'
  | 'gamepad'

function Icon({ name }: { name: IconName }) {

  return (

    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >

      {name === 'search' && (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="m16 16 5 5" />
        </>
      )}

      {name === 'cart' && (
        <>
          <path d="M2 3h3l3 13h11l3-10H6" />
          <circle cx="9" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
        </>
      )}

      {name === 'user' && (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 22v-2a8 8 0 0 1 16 0v2" />
        </>
      )}

      {name === 'orders' && (
        <>
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M9 8h6M9 12h6M9 16h6" />
        </>
      )}

      {name === 'logout' && (
        <>
          <path d="M10 3H4v18h6" />
          <path d="M9 12h12m-5-5 5 5-5 5" />
        </>
      )}

      {name === 'gamepad' && (
        <>
          <rect x="2" y="6" width="20" height="12" rx="5" />
          <path d="M7 9v6M4 12h6M16 10h.01M19 13h.01" />
        </>
      )}

    </svg>

  )
}

export default Icon