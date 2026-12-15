/**
 * Unified studio canvas layout where the cinema backdrop image dissolves
 * smoothly into the page surface instead of sitting in a separate boxed column.
 * Hidden in print so only the document prints.
 */
export default function StudioSplitLayout({
  image,
  imageClassName = 'object-center',
  variant = 'paper',
  maxWidthClass = 'max-w-3xl',
  children,
}) {
  const isBackdrop = variant === 'backdrop'

  return (
    <div
      className={`relative flex-1 overflow-hidden print:overflow-visible print:bg-white ${
        isBackdrop ? 'bg-[#161410]' : 'bg-[#FFFDF4]'
      }`}
    >
      {!isBackdrop && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-72 bg-gradient-to-r from-[#0B0A08]/85 via-[#0B0A08]/35 to-transparent md:block lg:hidden print:hidden"
        />
      )}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 hidden lg:block print:hidden ${
          isBackdrop ? 'w-[46%] xl:w-[44%]' : 'w-[44%] xl:w-[42%]'
        }`}
      >
        <img
          src={image}
          alt=""
          className={`h-full w-full object-cover ${isBackdrop ? 'opacity-80' : 'opacity-90'} ${imageClassName}`}
        />
        {isBackdrop ? (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0A08]/85 via-[#161410]/60 to-[#161410]" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#161410]/60 via-transparent to-[#161410]/90" />
          </>
        ) : (
          <>
            <div className="absolute inset-y-0 left-0 w-72 bg-gradient-to-r from-[#0B0A08]/85 via-[#0B0A08]/45 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FFFDF4]/45 to-[#FFFDF4]" />
            <div className="absolute inset-y-0 right-0 w-3/5 bg-gradient-to-r from-transparent via-[#FFFDF4]/85 to-[#FFFDF4]" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#FFFDF4]/25 via-transparent to-[#FFFDF4]/55" />
          </>
        )}
      </div>

      <div className="sidebar-safe-pl relative z-10 w-full print:p-0">
        <div
          className={`mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-12 print:max-w-none print:p-0 ${
            isBackdrop ? 'lg:pl-[18%] lg:pr-10' : 'lg:pl-[31%] lg:pr-12 xl:pl-[30%]'
          }`}
        >
          <div className={`mx-auto w-full ${maxWidthClass}`}>{children}</div>
        </div>
      </div>
    </div>
  )
}
