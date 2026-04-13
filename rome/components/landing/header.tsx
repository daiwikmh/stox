import Link from "next/link"

export const LandingHeader = () => {
  return (
    <div className="fixed z-50 pt-8 md:pt-14 top-0 left-0 w-full">
      <header className="flex items-center justify-between container">
        <Link href="/" className="text-2xl font-bold text-white tracking-tight">
          STELA
        </Link>
        <nav className="flex items-center justify-center gap-x-10">
          {["Docs", "Dashboard"].map((item) => (
            <Link
              key={item}
              className="uppercase hidden lg:inline-block font-mono text-foreground/60 hover:text-foreground/100 duration-150 transition-colors ease-out text-sm"
              href={item === "Docs" ? "/docs" : `/${item.toLowerCase()}`}
            >
              {item}
            </Link>
          ))}
        </nav>
        <Link
          className="uppercase transition-colors ease-out duration-150 font-mono text-primary hover:text-primary/80 text-sm"
          href="/api/catalog"
        >
          API Catalog
        </Link>
      </header>
    </div>
  )
}
