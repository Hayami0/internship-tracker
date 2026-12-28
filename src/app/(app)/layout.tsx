import { cookies } from "next/headers";
import { ThemePicker } from "@/components/theme-picker";
import { parseTheme, THEME_COOKIE } from "@/lib/theme";

// Around every private page. The login check is in each page, not here,
// because a layout is not run again when you move between pages.
export default async function PrivateLayout({ children }: LayoutProps<"/">) {
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
  return (
    <>
      <div className="flex-1">{children}</div>
      <footer className="px-5 pt-6 pb-10 md:px-14">
        <div className="mx-auto max-w-6xl">
          <ThemePicker initial={theme} />
        </div>
      </footer>
    </>
  );
}
